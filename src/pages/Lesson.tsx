import { Link } from 'react-router-dom'

import { LessonCompletion } from '../components/LessonCompletion'
import { equilibriumLesson } from '../features/equilibrium'

export function Lesson({ complete, onComplete }: { complete: boolean; onComplete: () => Promise<boolean> }) {
  return <article className="wrap section lesson">
    <Link className="text-link" to="/learn/introduction">Introduction to Economics</Link>
    <header className="page-heading"><span className="eyebrow">100 LEVEL · SAMPLE LESSON</span><h1>Scarcity and opportunity cost</h1><p>Learn why limited resources force choices and how to identify what a decision costs.</p></header>
    <section className="panel"><h2>Scarcity forces choices</h2><p>People have limited time, income, land, and labour relative to what they want to do with them. Scarcity is this tension between limited resources and competing uses. It arises even when a resource is plentiful if there is insufficient supply for every desired use.</p>
    <h2>Opportunity cost</h2><p>The opportunity cost of a choice is the value of the next best alternative you give up. For example, if a student spends Saturday morning at a paid shift instead of revising or playing football, and revision was their next best option, the opportunity cost is the value of the missed revision.</p></section>
    <section className="panel"><h2>Worked example</h2><p>A student has ₦3,000 set aside. They can spend it on transport to a revision session, a data bundle for online study, or a course notebook. They rank the options in that order and choose the revision session.</p><p><strong>Opportunity cost.</strong> The benefit they would have received from the data bundle. The ₦3,000 is the money spent and the notebook ranked third.</p></section>
    <section className="panel"><h2>Read a trade-off</h2><p>In this illustrative one-hour production schedule, moving from 10 to 15 printed handouts reduces bound notes from 4 to 2.</p><table><caption>Possible output from one hour at a campus print shop</caption><thead><tr><th scope="col">Printed handouts</th><th scope="col">Bound notes</th></tr></thead><tbody><tr><td>5</td><td>6</td></tr><tr><td>10</td><td>4</td></tr><tr><td>15</td><td>2</td></tr></tbody></table><p>Opportunity cost per added handout = 2 bound notes ÷ 5 handouts = 0.4 bound notes per handout across that segment.</p></section>
    <section className="panel"><h2>Check your understanding</h2><details><summary>What does a student give up by attending a tutorial if their next best use of the hour is a shift paying ₦1,500?</summary><p>The earnings from the shift, ₦1,500, assuming those earnings are the only benefit the student would have received from the shift.</p></details><details><summary>What is the opportunity cost of moving from 5 to 10 handouts in the table?</summary><p>Two bound notes. The shop can bind four notes after the change instead of six.</p></details></section>
    <LessonCompletion complete={complete} onComplete={onComplete} />
    <div className="actions"><Link className="button outline" to={equilibriumLesson}>Continue to market equilibrium</Link><Link className="button outline" to="/learn/introduction">Back to course</Link><Link className="button outline" to="/prep?topic=scarcity">Practise scarcity and opportunity cost</Link><Link className="button outline" to="/lab?topic=scarcity">Run the opportunity-cost experiment</Link></div>
  </article>
}
