import { Link } from 'react-router-dom'
import { LessonCompletion } from '../components/LessonCompletion'

export function EquilibriumLesson({ complete, onComplete }: { complete: boolean; onComplete: () => Promise<boolean> }) {
  return <article className="wrap section lesson">
    <Link className="text-link" to="/learn/introduction">Introduction to Economics</Link>
    <header className="page-heading"><span className="eyebrow">100 LEVEL · ECONLEARN</span><h1>Demand, supply, and market equilibrium</h1><p>Use a Nigerian maize market to explain how buyers and sellers arrive at a price.</p></header>
    <section className="panel">
      <h2>Demand and supply</h2>
      <p>Demand shows how much buyers are willing and able to purchase at each price. Supply shows how much sellers are willing and able to offer. Holding other factors fixed, a higher price typically reduces quantity demanded and increases quantity supplied.</p>
      <h2>Movements and shifts</h2>
      <p>A change in the price of maize moves buyers and sellers along their existing curves. A change such as a better harvest shifts supply because farmers can offer more at each price. An increase in orders from food processors can shift demand because buyers want more at each price.</p>
    </section>
    <section className="panel">
      <h2>Find equilibrium in a maize market</h2>
      <p>Imagine a local Nigerian market selling small bags of maize. In this illustrative model, P is the price in hundreds of naira and Q is the number of bags per market day.</p>
      <p><strong>Demand.</strong> Qd = 100 − 2P</p>
      <p><strong>Supply.</strong> Qs = 20 + 2P</p>
      <p>At equilibrium, Qd = Qs. Solving 100 − 2P = 20 + 2P gives P = 20, or <strong>₦2,000 per bag</strong>. Substituting into either equation gives <strong>60 bags per day</strong>.</p>
      <p>At ₦1,500 buyers want 70 bags and sellers offer 50, leaving a shortage of 20. At ₦2,500 buyers want 50 bags and sellers offer 70, leaving a surplus of 20.</p>
    </section>
    <section className="panel">
      <h2>Check your understanding</h2>
      <details><summary>What happens after a better harvest if demand stays the same?</summary><p>Supply increases at each price. In this model, the equilibrium price falls and equilibrium quantity rises.</p></details>
      <details><summary>If the price alone rises, which curve shifts?</summary><p>With other determinants held fixed, both quantities change along their existing curves.</p></details>
    </section>
    <LessonCompletion complete={complete} onComplete={onComplete} />
    <div className="actions"><Link className="button outline" to="/lab?topic=equilibrium">Run the market experiment</Link><Link className="button outline" to="/prep?topic=equilibrium">Take the equilibrium quiz</Link><Link className="button outline" to="/prep?topic=demand-supply">Practise demand and supply</Link><Link className="button outline" to="/library?q=Market+equilibrium">Open revision materials</Link></div>
  </article>
}
