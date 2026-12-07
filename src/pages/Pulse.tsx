import { useEffect, useState } from 'react'
import { indicators } from '../data/indicators'

type Point = { period: string; value: number }
type Series = {
  points: Point[]
  status: 'available' | 'cached' | 'unavailable'
  checkedAt: string | null
  datasetUpdated: string | null
  sourceUrl: string
}
type Feed = { series: Record<string, Series> }

const number = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 2 })
const time = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' })
const month = new Intl.DateTimeFormat('en-NG', { year: 'numeric', month: 'short', timeZone: 'UTC' })
const day = new Intl.DateTimeFormat('en-NG', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
const groups = [...new Set(indicators.map(item => item.group))]

function periodLabel(period: string) {
  if (period.length === 4) return period
  if (period.length === 7) return month.format(new Date(period + '-01T00:00:00Z'))
  return day.format(new Date(period + 'T00:00:00Z'))
}

function chartLabel(period: string) {
  if (period.length === 4) return period
  if (period.length === 7) return month.format(new Date(period + '-01T00:00:00Z')).replace(/20(\d{2})$/, '’$1')
  return periodLabel(period).replace(/ \d{4}$/, '')
}

function valueLabel(value: number, unit: string) {
  return number.format(value) + (unit.startsWith('%') ? unit : ' ' + unit)
}

export function Pulse() {
  const [indicatorId, setIndicatorId] = useState(indicators[0].id)
  const [selectedPeriod, setSelectedPeriod] = useState('')
  const [history, setHistory] = useState(8)
  const [feed, setFeed] = useState<Feed | null>(null)
  const [failed, setFailed] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [loading, setLoading] = useState(true)
  const indicator = indicators.find(item => item.id === indicatorId) ?? indicators[0]
  const series = feed?.series[indicator.id]
  const points = series?.points.slice(-history) ?? []
  const latest = points.at(-1)
  const selected = points.find(point => point.period === selectedPeriod) ?? latest
  const min = Math.min(0, ...points.map(point => point.value))
  const max = Math.max(0, ...points.map(point => point.value))
  const scale = max - min || 1
  const zero = (0 - min) / scale * 100

  useEffect(() => {
    let controller: AbortController | undefined
    async function load() {
      controller?.abort()
      const request = new AbortController()
      controller = request
      setLoading(true)
      setFailed(false)
      try {
        const result = await fetch('/api/pulse', { signal: request.signal })
        if (!result.ok) throw new Error('Feed unavailable')
        const next: Feed = await result.json()
        if (!next.series) throw new Error('Invalid feed')
        if (!request.signal.aborted) setFeed(next)
      } catch {
        if (!request.signal.aborted) setFailed(true)
      } finally {
        if (!request.signal.aborted) setLoading(false)
      }
    }
    void load()
    const timer = window.setInterval(load, 15 * 60 * 1000)
    return () => { window.clearInterval(timer); controller?.abort() }
  }, [refresh])

  return <div className="wrap section">
    <header className="page-heading section-row"><div><span className="eyebrow">ECONPULSE</span>
      <h1>Nigeria’s economic indicators</h1><p>Explore published data on prices, markets, growth, trade, and jobs. Observation dates show the period each figure describes.</p></div>
      <button className="button outline" disabled={loading} onClick={() => setRefresh(value => value + 1)}>{loading ? 'Checking sources…' : 'Check for updates'}</button>
    </header>
    {failed && <p role="status">{feed ? 'Refresh failed. Showing previously loaded observations.' : 'Data could not be loaded. Check for updates to try again.'}</p>}
    <div className="pulse-summary">{['exchange', 'mpr', 'inflation', 'gdp'].map(id => {
      const item = indicators.find(entry => entry.id === id)!
      const current = feed?.series[id]?.points.at(-1)
      return <button type="button" className="panel pulse-tile" key={id} aria-pressed={indicatorId === id}
        onClick={() => { setIndicatorId(id); setSelectedPeriod('') }}>
        <span>{item.label}</span><strong>{current ? valueLabel(current.value, item.unit) : '—'}</strong>
        <small>{current ? periodLabel(current.period) : loading ? 'Checking source' : 'Unavailable'}</small>
      </button>
    })}</div>
    <div className="pulse-grid">
      <section className="panel">
        <div className="filters">
          <label className="filter-label pulse-select">Indicator<select value={indicator.id} onChange={event => { setIndicatorId(event.target.value); setSelectedPeriod('') }}>
            {groups.map(group => <optgroup key={group} label={group}>{indicators.filter(item => item.group === group).map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</optgroup>)}
          </select></label>
          <label className="filter-label">History<select value={history} onChange={event => setHistory(Number(event.target.value))}>
            <option value={8}>Latest 8 observations</option><option value={15}>Latest 15 observations</option><option value={30}>All available</option>
          </select></label>
        </div>
        {selected ? <>
          <figure className="pulse-figure">
            <figcaption>{indicator.label} · {indicator.unit}</figcaption>
            {points.length > 1 && <div className="pulse-chart-scroll"><div className="pulse-bars" role="group" aria-label="Select a published observation"
              style={{ gridTemplateColumns: `repeat(${points.length}, minmax(46px, 1fr))` }}>
              {points.map(point => <button key={point.period} type="button" aria-pressed={selected.period === point.period}
                aria-label={`${periodLabel(point.period)}, ${valueLabel(point.value, indicator.unit)}`}
                onClick={() => setSelectedPeriod(point.period)} className="pulse-bar">
                <span className="pulse-bar-track pulse-live-track">
                  <span className="pulse-zero" style={{ bottom: `${zero}%` }} />
                  <span className="pulse-live-bar" style={{
                    bottom: `${point.value < 0 ? (point.value - min) / scale * 100 : zero}%`,
                    height: `${Math.abs(point.value) / scale * 100}%`,
                  }} />
                </span>
                <span>{chartLabel(point.period)}</span>
              </button>)}
            </div></div>}
          </figure>
          <p className="pulse-reading" aria-live="polite"><strong>{periodLabel(selected.period)}</strong> · {valueLabel(selected.value, indicator.unit)}</p>
          {series?.status === 'cached' && <p role="status">The source did not respond. Showing the last successful fetch.</p>}
          <details className="pulse-table"><summary>View published values as a table</summary>
            <table><thead><tr><th scope="col">Period</th><th scope="col">{indicator.unit}</th></tr></thead><tbody>
              {[...points].reverse().map(point => <tr key={point.period}><th scope="row">{periodLabel(point.period)}</th><td>{number.format(point.value)}</td></tr>)}
            </tbody></table>
          </details>
        </> : <p role="status">{loading ? 'Loading published observations…' : 'No observations are available from this feed right now.'}</p>}
      </section>
      <aside className="panel">
        <h2>What it measures</h2><p>{indicator.definition}</p>
        <h2>Source and frequency</h2>
        <p>{indicator.source === 'cbn' ? 'Central Bank of Nigeria (CBN)' : 'World Bank · World Development Indicators'} · {indicator.source === 'cbn' ? indicator.frequency : 'Annual'}</p>
        {latest && <p>Latest observation: {periodLabel(latest.period)}</p>}
        {series?.datasetUpdated && <p>Dataset update: {periodLabel(series.datasetUpdated)}</p>}
        {series?.checkedAt && <p>Source checked: {time.format(new Date(series.checkedAt))} WAT</p>}
        {series?.sourceUrl && <p><a className="text-link" href={series.sourceUrl} target="_blank" rel="noreferrer">Open the original source</a></p>}
        <h2>Official releases</h2><p>Browse Nigeria’s latest statistical releases for monthly inflation and quarterly GDP.</p>
        <p><a className="text-link" href="https://www.nigerianstat.gov.ng/" target="_blank" rel="noreferrer">National Bureau of Statistics</a></p>
      </aside>
    </div>
  </div>
}
