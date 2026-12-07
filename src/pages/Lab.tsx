import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MarketChart } from '../components/MarketChart'
import { ElasticityExperiment, ScarcityExperiment } from '../components/TopicExperiments'
import { experimentPath, experiments } from '../data/experiments'
import { quizPath } from '../data/quizzes'
import { marketEquilibrium, shiftLimit } from '../features/equilibrium'

const format = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 0 })
const baseline = marketEquilibrium(0, 0)

function comparison(change: number, unit: string) {
  return change === 0 ? 'No change from baseline'
    : `${format.format(Math.abs(change))} ${unit} ${change > 0 ? 'above' : 'below'} baseline`
}

export function Lab() {
  const [params] = useSearchParams()
  const topic = params.get('topic')
  const experiment = experiments.find(item => item.id === topic)

  if (!experiment) return <div className="wrap section narrow">
    <header className="page-heading"><span className="eyebrow">ECONLAB</span><h1>Choose an experiment topic</h1>
      <p>Change the inputs and observe what happens in each economic model.</p>
      {topic && <p role="status">That experiment is unavailable. Choose a topic below.</p>}
    </header>
    <div className="community-threads">{experiments.map(item => <article className="panel" key={item.id}>
      <h2><Link className="text-link" to={experimentPath(item.id)}>{item.title}</Link></h2><p>{item.description}</p>
    </article>)}</div>
  </div>

  return <div className="wrap section">
    <header className="page-heading"><span className="eyebrow">ECONLAB · INTRODUCTION TO ECONOMICS</span>
      <h1>{experiment.title} experiment</h1><p>{experiment.description}</p><Link className="text-link" to="/lab">Choose a different topic</Link>
    </header>
    {experiment.id === 'scarcity' ? <ScarcityExperiment />
      : experiment.id === 'elasticity' ? <ElasticityExperiment />
      : <MarketExperiment key={experiment.id} shifts={experiment.id === 'demand-supply'} />}
    {'quiz' in experiment && <div className="actions">
      <Link className="button outline" to={experiment.lesson}>Review the lesson</Link>
      <Link className="button primary" to={quizPath(experiment.quiz)}>Take the topic quiz</Link>
    </div>}
  </div>
}

function MarketExperiment({ shifts }: { shifts: boolean }) {
  const [demandShift, setDemandShift] = useState(0)
  const [supplyShift, setSupplyShift] = useState(0)
  const [postedPrice, setPostedPrice] = useState(20)
  const market = marketEquilibrium(demandShift, supplyShift)
  const wanted = market.demand - 2 * postedPrice
  const offered = market.supply + 2 * postedPrice
  const gap = wanted - offered

  return <>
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
        {shifts && <label className="range-label">Posted price <strong>₦{format.format(postedPrice * 100)}</strong>
          <input type="range" min={10} max={35} value={postedPrice} aria-valuetext={`${postedPrice * 100} naira`} onChange={event => setPostedPrice(event.target.valueAsNumber)} />
        </label>}
        <button className="button outline" onClick={() => { setDemandShift(0); setSupplyShift(0); setPostedPrice(20) }}>Reset to baseline</button>
        <div className="equation">
          <p>Qd = {market.demand} − 2P</p><p>Qs = {market.supply} + 2P</p>
          <p>Equilibrium P = ({market.demand} − {market.supply}) ÷ 4 = {market.price} hundreds of naira</p>
        </div>
      </section>
      <section className="panel">
        <h2>Demand and supply curves</h2>
        <div className="chart-legend"><span>Demand</span><span>Supply</span><span>Equilibrium</span></div>
        <MarketChart market={market} />
        {shifts && <p className="pulse-reading" aria-live="polite">At the posted price, buyers want <strong>{wanted} bags</strong> and sellers offer <strong>{offered} bags</strong>. {gap === 0 ? 'The market clears.' : `There is a ${gap > 0 ? 'shortage' : 'surplus'} of ${Math.abs(gap)} bags.`}</p>}
        <div className="market-results" aria-live="polite">
          <div><span>Equilibrium price</span><strong>₦{format.format(market.price * 100)}</strong><small>{comparison((market.price - baseline.price) * 100, 'naira')}</small></div>
          <div><span>Equilibrium quantity</span><strong>{market.quantity} bags</strong><small>{comparison(market.quantity - baseline.quantity, 'bags')}</small></div>
        </div>
      </section>
    </div>
    <section className="panel experiment-followup">
      <h2>Try a better harvest</h2><p>Reset the model and increase supply by 20 bags. Why does the market clear at ₦1,500 and 70 bags, even though buyers’ demand curve stays fixed?</p>
    </section>
  </>
}
