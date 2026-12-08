import { BarChart3, BookOpen, CheckCircle2, FlaskConical, GraduationCap, LayoutDashboard, LineChart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CourseCard } from '../components/UI'
import { courses } from '../data/curriculum'
import { modules } from '../data/modules'

export function Home() {
  return <>
    <section className="hero wrap">
      <div className="hero-copy">
        <span className="eyebrow hero-label"><GraduationCap size={17} /> Built for Nigerian university students</span>
        <h1>Economics Beyond <em><span>the Classroom.</span></em></h1>
        <p>Understand the ideas that shape our world. Study university-level Economics, connect theory to everyday decisions, and build confidence one topic at a time.</p>
        <div className="actions"><Link className="button primary" to="/start">Get Started</Link><Link className="button outline" to="/learn">Explore Courses</Link></div>
        <div className="hero-note"><CheckCircle2 size={17} /> Designed for 100–400 level students</div>
      </div>
      <div className="hero-visual">
        <div className="hero-photo">
          <img src="/students.jpg" width="1200" height="900" alt="Two university students studying together in a library" fetchPriority="high" />
        </div>
        <Link to="/dashboard" className="preview-card"><span className="preview-icon"><LayoutDashboard size={22} /></span><span><strong>Your learning dashboard</strong><small>Continue learning · Scarcity and choice</small></span></Link>
      </div>
    </section>
    <section className="feature-section"><div className="wrap">
      <div className="section-heading centered"><span className="eyebrow">THE ECONHUB EXPERIENCE</span><h2>One place to study Economics</h2><p>From your first lecture to your final year, explore the tools that support each stage of your degree.</p></div>
      <div className="module-grid">{modules.map(module => <Link className="module-card" key={module.path} to={module.path}><span className="tile-icon"><module.icon size={23} /></span><h3>{module.name}</h3><p>{module.description}</p></Link>)}</div>
    </div></section>
    <section className="wrap section"><div className="section-heading section-row"><div><span className="eyebrow">ECONLEARN</span><h2>Start with the fundamentals</h2><p>Explore three courses in the 100-level catalog.</p></div><Link className="button outline" to="/learn">Browse all courses</Link></div><div className="course-grid">{courses.filter(course => course.level === 100).map(course => <CourseCard key={course.id} course={course} />)}</div></section>
    <section className="wrap split-feature">
      <article className="promo lab-promo"><FlaskConical size={28} /><h2>See a market in motion</h2><p>Change demand and supply in a maize market and watch the equilibrium price and quantity update.</p><Link className="button light" to="/lab">Open EconLab</Link></article>
      <article className="promo pulse-promo"><LineChart size={28} /><h2>Economics in the real world</h2><p>Explore how indicators such as inflation, output, and employment help explain changes in Nigeria’s economy.</p><Link className="button outline" to="/pulse">Preview EconPulse</Link></article>
    </section>
    <section className="section wrap"><div className="section-heading centered"><span className="eyebrow">HOW ECONHUB WORKS</span><h2>Set up your study path</h2></div><div className="steps">
      <article><GraduationCap /><h3>Choose your level</h3><p>Select a university and academic level to see relevant courses.</p></article>
      <article><BookOpen /><h3>Study a topic</h3><p>Work through a definition, a Nigerian example, and revision questions.</p></article>
      <article><BarChart3 /><h3>Apply what you learn</h3><p>Use the ideas from a lesson to explain choices you see around you.</p></article>
    </div></section>
    <section className="wrap final-cta"><h2>Ready to start learning?</h2><Link className="button primary" to="/start">Set up your workspace</Link></section>
  </>
}
