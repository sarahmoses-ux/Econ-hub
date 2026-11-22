import { Link } from 'react-router-dom'
import { modules } from '../data/modules'

const previewContent: Record<string, { title: string; body: string }> = {
  '/lab': { title: 'Market equilibrium', body: 'At equilibrium, the quantity buyers want to buy equals the quantity sellers want to sell. As an example, a better harvest can increase supply and reduce the equilibrium price when demand is unchanged.' },
  '/prep': { title: 'Practice and revise', body: 'Planned assessments will cover Economics topics by course and give explanations for each answer. You can try the self-check questions in the sample lesson today.' },
  '/pulse': { title: 'Inflation and the consumer price index', body: 'A consumer price index measures the price of a representative basket of goods and services over time. Inflation measures how quickly that index changes. A lower positive inflation rate means prices are still rising, at a slower rate.' },
  '/community': { title: 'Course discussions and study groups', body: 'The planned community will give students space to ask about coursework and compare explanations. A typical discussion could ask why a harvest changes the supply of maize.' },
  '/library': { title: 'Readings and course notes', body: 'The planned library will organize original and authorized study materials by course and level. Open the Economics catalog for the available course outlines and sample lesson.' },
}

export function Preview({ path }: { path: string }) {
  const module = modules.find(item => item.path === path)!
  const content = previewContent[path]
  return <div className="wrap section narrow">
    <header className="page-heading"><span className="tile-icon"><module.icon size={26} /></span><span className="eyebrow">MODULE PREVIEW</span><h1>{module.name}</h1><p>{module.description}</p></header>
    <section className="panel"><h2>{content.title}</h2><p>{content.body}</p></section>
    <Link className="button primary" to="/learn/introduction/scarcity">Read the sample lesson</Link>
  </div>
}
