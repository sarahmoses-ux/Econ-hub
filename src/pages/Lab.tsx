import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MarketChart } from '../components/MarketChart'
import { equilibriumLesson, marketEquilibrium, shiftLimit } from '../features/equilibrium'

const format = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 })
const baseline = marketEquilibrium(0, 0)

function comparison(change: number, unit: string) {
  return change === 0 ? 'No change from baseline'
    : `${format.format(Math.abs(change))} ${unit} ${change > 0 ? 'above' : 'below'} baseline`
}

export function Lab() {
  const [demandShift, setDemandShift] = useState(0)
  const [supplyShift, setSupplyShift] = useState(0)
  const market = marketEquilibrium(demandShift, supplyShift)

  return <div className="wrap section">
    <header className="page-heading"><span className="eyebrow">ECONLAB · INTRODUCTION TO ECONOMICS</span><h1>Market equilibrium experiment</h1><p>Shift demand and supply in an illustrative Nigerian maize market. See how each change affects the price and quantity at which the market clears.</p></header>
    <div className="experiment-grid">
      <section className="panel">
        <h2>Change market conditions</h2>
        <p>Each shift adds or removes bags at every price. The slopes stay fixed.</p>
        <label className="range-label">Demand shift <strong>{demandShift} bags</strong>
          <input type="range" min={-shiftLimit} max={shiftLimit} value={demandShift} aria-valuetext={`${demandShift} bags`} onChange={event => setDemandShift(event.target.valueAsNumber)} />
        </label>
        <label className="range-label">Supply shift <strong>{supplyShift} bags</strong>
          <input type="range" min={-shiftLimit} max={shiftLimit} value={supplyShift} aria-valuetext={`${supplyShift} bags`} onChange={event => setSupplyShift(event.target.valueAsNumber)} />
        </label>
        <button className="button outline" onClick={() => { setDemandShift(0); setSupplyShift(0) }}>Reset to baseline</button>
        <div className="equation">
          <p>Qd = {market.demand} − 2P</p><p>Qs = {market.supply} + 2P</p>
          <p>P = ({market.demand} − {market.supply}) ÷ 4 = {market.price} hundreds of naira</p>
        </div>
      </section>
      <section className="panel">
        <h2>Demand and supply curves</h2>
        <div className="chart-legend"><span>Demand</span><span>Supply</span><span>Equilibrium</span></div>
        <MarketChart market={market} />
        <div className="market-results" aria-live="polite">
          <div><span>Equilibrium price</span><strong>₦{format.format(market.price * 100)}</strong><small>{comparison((market.price - baseline.price) * 100, 'naira')}</small></div>
          <div><span>Equilibrium quantity</span><strong>{market.quantity} bags</strong><small>{comparison(market.quantity - baseline.quantity, 'bags')}</small></div>
        </div>
      </section>
    </div>
    <section className="panel experiment-followup">
      <h2>Try a better harvest</h2><p>Reset the model and increase supply by 20 bags. Why does the market clear at ₦1,500 and 70 bags, even though buyers’ demand curve stays fixed?</p>
      <div className="actions"><Link className="button outline" to={equilibriumLesson}>Review the lesson</Link><Link className="button primary" to="/prep">Take the equilibrium quiz</Link></div>
    </section>
  </div>
}
