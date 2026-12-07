import { useState } from 'react'
import { Link } from 'react-router-dom'
import { equilibriumLesson, scarcityLesson } from '../features/equilibrium'

const threads = [
  { id: 'harvest', category: 'Course questions', title: 'Why can a better harvest lower the price of maize?', course: 'Introduction to Economics', prompt: 'If more bags are available after harvest, what happens at the old market price?', reply: 'Supply shifts right because sellers offer more at each price. At the old price there is a surplus. Holding demand fixed, the new equilibrium has a lower price and a higher quantity.', path: equilibriumLesson, link: 'Read the equilibrium lesson' },
  { id: 'revision', category: 'Study groups', title: '100-level market equilibrium revision group', course: 'Introduction to Economics', prompt: 'A sample session could start by solving for equilibrium individually, then comparing why prices rise or fall after a shift.', reply: 'Use the baseline model in EconLab. One student changes supply, another predicts the outcome, and the group explains any difference between its prediction and the result.', path: '/lab?topic=equilibrium', link: 'Open the group exercise' },
  { id: 'tradeoff', category: 'Student explanations', title: 'How I identify the next best alternative', course: 'Introduction to Economics', prompt: 'Suppose I can attend a tutorial, take a paid shift, or visit a friend. How do I explain the opportunity cost of attending?', reply: 'Rank the alternatives you gave up. If the paid shift was your next choice, the opportunity cost is the value of the shift you gave up.', path: scarcityLesson, link: 'Review opportunity cost' },
  { id: 'resources', category: 'Resources', title: 'Revision materials for market equilibrium', course: 'Introduction to Economics', prompt: 'What should I read before practising supply and demand shifts?', reply: 'Start with the single-page guide. Work through its baseline equations, then explain how a change in demand differs from a movement along the curve.', path: '/library?q=Market+equilibrium', link: 'Browse the revision materials' },
]

const categories = ['All categories', ...new Set(threads.map(thread => thread.category))]

export function Community() {
  const [category, setCategory] = useState(categories[0])
  const visible = threads.filter(thread => category === categories[0] || thread.category === category)
  return <div className="wrap section narrow">
    <header className="page-heading"><span className="eyebrow">ECONCONNECT · COMMUNITY PREVIEW</span><h1>Study Economics together</h1><p>Browse sample questions, student explanations, and a study-group exercise. These examples show how the community will work.</p></header>
    <label className="filter-label community-filter">Discussion category<select value={category} onChange={event => setCategory(event.target.value)}>
      {categories.map(option => <option key={option}>{option}</option>)}
    </select></label>
    <div className="community-threads">{visible.map(thread => <article className="panel" key={thread.id}>
      <p className="community-meta">{thread.category} · {thread.course}</p>
      <h2>{thread.title}</h2><p>{thread.prompt}</p>
      <details><summary>{thread.category === 'Study groups' ? 'View sample study plan' : 'Read sample reply'}</summary>
        <p>{thread.reply}</p><p><Link className="text-link" to={thread.path}>{thread.link}</Link></p>
      </details>
    </article>)}</div>
  </div>
}
