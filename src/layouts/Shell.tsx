import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Brand } from '../components/UI'
import { modules } from '../data/modules'

export function Shell() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])

  return <>
    <a className="skip" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
    <header className="site-header"><div className="wrap header-inner">
      <Brand />
      <button className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="public-nav" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav id="public-nav" className={open ? 'top-nav is-open' : 'top-nav'} aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        {modules.map(module => <NavLink key={module.path} to={module.path}>{module.nav}</NavLink>)}
        <Link className="button primary nav-cta" to="/start">Get Started</Link>
      </nav>
    </div></header>
    <main id="main" tabIndex={-1}><Outlet /></main>
    <footer className="site-footer"><div className="wrap footer-row"><div><Brand /><p>Economics Beyond the Classroom</p></div><nav aria-label="Footer"><Link to="/learn">Courses</Link><Link to="/dashboard">Dashboard</Link><Link to="/start">Student setup</Link></nav></div><div className="wrap footer-bottom">EconHub · Built for Economics students in Nigeria</div></footer>
  </>
}
