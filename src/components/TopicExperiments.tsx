import { useState } from 'react'
import { midpointElasticity, printShop } from '../features/lab-models'

const number = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 2 })

export function ScarcityExperiment() {
  const [handouts, setHandouts] = useState(10)
  const { notes, notesForgone } = printShop(handouts)
  return <div className="experiment-grid">
    <section className="panel">
      <h2>Allocate the print shop’s time</h2>
      <p>One hour can produce up to 20 handouts or 8 bound notes. The model assumes a constant trade-off.</p>
      <label className="range-label">Handouts <strong>{handouts}</strong>
        <input type="range" min={0} max={20} step={5} value={handouts} onChange={event => setHandouts(event.target.valueAsNumber)} />
      </label>
      <button className="button outline" onClick={() => setHandouts(10)}>Reset to baseline</button>
    </section>
    <section className="panel">
      <h2>Output and opportunity cost</h2>
      <div className="market-results" aria-live="polite">
        <div><span>Bound notes produced</span><strong>{notes}</strong></div>
        <div><span>Bound notes forgone</span><strong>{notesForgone}</strong></div>
      </div>
      <p>At 10 handouts and 4 bound notes, what would it cost to print another 5 handouts?</p>
      <details className="pulse-table"><summary>Check your reasoning</summary><p>Two bound notes. Five more handouts reduce the number of notes from four to two.</p></details>
    </section>
  </div>
}

export function ElasticityExperiment() {
  const [price, setPrice] = useState(3000)
  const result = midpointElasticity(price)
  const value = result.elasticity
  const classification = value === null ? 'Choose a price different from ₦2,000.'
    : Math.abs(value - 1) < 0.000001 ? 'Unit elastic' : value > 1 ? 'Elastic' : 'Inelastic'
  return <div className="experiment-grid">
    <section className="panel">
      <h2>Change the price of maize</h2>
      <p>Start at ₦2,000 and 60 bags. Move along the fixed demand curve Qd = 100 − 2P, where P is measured in hundreds of naira.</p>
      <label className="range-label">New price <strong>₦{number.format(price)}</strong>
        <input type="range" min={1000} max={4000} step={100} value={price} aria-valuetext={`${price} naira`} onChange={event => setPrice(event.target.valueAsNumber)} />
      </label>
      <button className="button outline" onClick={() => setPrice(3000)}>Reset experiment</button>
    </section>
    <section className="panel">
      <h2>Midpoint elasticity</h2>
      <div className="market-results" aria-live="polite">
        <div><span>New quantity demanded</span><strong>{result.quantity} bags</strong></div>
        <div><span>Elasticity magnitude</span><strong>{value === null ? '—' : number.format(value)}</strong><small>{classification}</small></div>
      </div>
      <p>Quantity change: {number.format(result.quantityChange * 100)}%. Price change: {number.format(result.priceChange * 100)}%. Each change uses the average of the old and new values as its denominator.</p>
      <p>Divide the absolute quantity change in percent by the absolute price change in percent. Try ₦1,500, then ₦3,000. How does the responsiveness compare?</p>
    </section>
  </div>
}
