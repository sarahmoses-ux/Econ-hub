const cbnRatesPage = 'https://www.cbn.gov.ng/IntOps/KeyRates.html'
const maxStaleMs = 48 * 60 * 60 * 1000
const retryDelayMs = 2 * 60 * 1000
const months = 'January February March April May June July August September October November December'.split(' ')

function cbnPeriod(raw) {
  if (typeof raw !== 'string') return null
  const day = /^([A-Za-z]+)-(\d{1,2})-(\d{4})$/.exec(raw.trim())
  const month = /^([A-Za-z]+)\s+(\d{4})$/.exec(raw.trim())
  if (!day && !month) return null
  const monthNumber = months.indexOf((day ?? month)[1]) + 1
  if (!monthNumber || (day && (+day[2] < 1 || +day[2] > 31))) return null
  const prefix = `${day ? day[3] : month[2]}-${String(monthNumber).padStart(2, '0')}`
  return day ? `${prefix}-${day[2].padStart(2, '0')}` : prefix
}

function cbnPoints(rows, indicator) {
  const points = new Map()
  for (const row of rows) {
    const period = cbnPeriod(row?.[indicator.dateKey])
    const raw = row?.[indicator.valueKey]
    if ((typeof raw !== 'number' && typeof raw !== 'string') || String(raw).trim() === '') continue
    const value = Number(String(raw).replace(/,/g, ''))
    if (period && Number.isFinite(value) && !points.has(period)) points.set(period, value)
  }
  return [...points].sort(([a], [b]) => a.localeCompare(b)).slice(-30).map(([period, value]) => ({ period, value }))
}

export function createPulseFeed(indicators, fetchSource = fetch) {
  const caches = new Map()
  const annual = indicators.filter(item => item.source === 'world-bank')
  const currentYear = new Date().getUTCFullYear()
  const worldBankUrl = `https://api.worldbank.org/v2/country/NGA/indicator/${annual.map(item => item.code).join(';')}?format=json&source=2&date=${currentYear - 20}:${currentYear}&per_page=1000`
  const cbnFeeds = [...new Set(indicators.filter(item => item.source === 'cbn').map(item => item.feed))]

  async function getSource(url, ttl, parse) {
    let cache = caches.get(url)
    if (!cache) {
      cache = { value: null, nextCheck: 0, pending: null, stale: false }
      caches.set(url, cache)
    }
    if (cache.pending) return cache.pending
    if (cache.nextCheck > Date.now()) return cache
    cache.pending = (async () => {
      try {
        const response = await fetchSource(url, { signal: AbortSignal.timeout(9000), headers: { Accept: 'application/json' } })
        if (!response.ok) throw new Error('Source unavailable')
        cache.value = parse(await response.json())
        cache.checkedAt = new Date().toISOString()
        cache.stale = false
        cache.nextCheck = Date.now() + ttl
      } catch {
        cache.stale = true
        cache.nextCheck = Date.now() + retryDelayMs
        if (!cache.checkedAt || Date.now() - Date.parse(cache.checkedAt) > maxStaleMs) cache.value = null
      } finally {
        cache.pending = null
      }
      return cache
    })()
    return cache.pending
  }

  return async () => {
    const [worldBank, ...cbn] = await Promise.all([
      getSource(worldBankUrl, 6 * 60 * 60 * 1000, payload => {
        if (!Array.isArray(payload?.[1]) || !payload[1].length) throw new Error('Unexpected World Bank response')
        return payload
      }),
      ...cbnFeeds.map(feed => getSource(`https://www.cbn.gov.ng/api/${feed}`, 15 * 60 * 1000, payload => {
        if (!Array.isArray(payload) || !payload.length) throw new Error('Unexpected CBN response')
        return payload
      })),
    ])

    const series = Object.fromEntries(indicators.map(indicator => {
      const source = indicator.source === 'world-bank' ? worldBank : cbn[cbnFeeds.indexOf(indicator.feed)]
      const points = indicator.source === 'cbn'
        ? cbnPoints(source.value ?? [], indicator)
        : (source.value?.[1] ?? []).filter(row => row?.countryiso3code === 'NGA' &&
          row.indicator?.id === indicator.code && /^\d{4}$/.test(row.date) &&
          typeof row.value === 'number' && Number.isFinite(row.value))
          .map(row => ({ period: row.date, value: row.value / (indicator.divisor ?? 1) }))
          .sort((a, b) => a.period.localeCompare(b.period))
      return [indicator.id, {
        points,
        status: points.length ? source.stale ? 'cached' : 'available' : 'unavailable',
        checkedAt: source.checkedAt ?? null,
        datasetUpdated: indicator.source === 'world-bank' ? source.value?.[0]?.lastupdated ?? null : null,
        sourceUrl: indicator.source === 'cbn' ? cbnRatesPage : `https://data.worldbank.org/indicator/${indicator.code}?locations=NG`,
      }]
    }))
    return { series }
  }
}
