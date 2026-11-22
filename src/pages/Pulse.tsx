import { useState } from 'react'
import { indicators } from '../data/indicators'

const number = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 1 })

export function Pulse() {
  const [indicatorId, setIndicatorId] = useState(indicators[0].id)
  const [periodIndex, setPeriodIndex] = useState(0)
  const indicator = indicators.find(item => item.id === indicatorId) ?? indicators[0]
  const maximum = Math.max(...indicator.values)
  const unit = indicator.unit
  const current = indicator.values[periodIndex]
  return <div className="wrap section">
    <header className="page-heading"><span className="eyebrow">ECONPULSE · DATA PREVIEW</span><h1>Read Nigeria’s economic indicators</h1><p>Practise interpreting economic data with fictional observations. All values on this page are sample data.</p></header>
    <div className="pulse-grid">
      <section className="panel">
        <label className="filter-label pulse-select">Indicator<select value={indicator.id} onChange={event => { setIndicatorId(event.target.value); setPeriodIndex(0) }}>
          {indicators.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
        <figure className="pulse-figure">
          <figcaption>{indicator.label} · {unit} · Sample data</figcaption>
          <div className="pulse-bars" role="group" aria-label="Select a sample period" style={{ gridTemplateColumns: `repeat(${indicator.periods.length}, minmax(0, 1fr))` }}>
            {indicator.periods.map((period, index) => <button key={period} type="button"
              aria-pressed={periodIndex === index}
              aria-label={`${period}, ${number.format(indicator.values[index])} ${unit}`}
              onClick={() => setPeriodIndex(index)}
              className="pulse-bar">
              <span className="pulse-bar-track"><span style={{ height: `${100 * indicator.values[index] / maximum}%` }} /></span>
              <span>{period}</span>
            </button>)}
          </div>
        </figure>
        <p className="pulse-reading" aria-live="polite"><strong>{indicator.periods[periodIndex]} example</strong> · {unit.startsWith('%') ? number.format(current) + unit : `${number.format(current)} ${unit}`}</p>
        <details className="pulse-table"><summary>View sample values as a table</summary>
          <table><thead><tr><th scope="col">Period</th><th scope="col">{unit}</th></tr></thead><tbody>
            {indicator.periods.map((period, index) => <tr key={period}><th scope="row">{period}</th><td>{number.format(indicator.values[index])}</td></tr>)}
          </tbody></table>
        </details>
      </section>
      <aside className="panel">
        <h2>What it measures</h2><p>{indicator.definition}</p>
        <h2>How to read the example</h2><p>{indicator.interpretation}</p>
        <h2>Planned data source</h2><p>{indicator.intendedSource === 'NBS' ? 'National Bureau of Statistics (NBS)' : 'Central Bank of Nigeria (CBN)'}</p>
      </aside>
    </div>
  </div>
}
