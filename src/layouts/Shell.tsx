import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Brand } from '../components/UI'
import { modules } from '../data/modules'

export function Shell({ studentAuth, signedIn, onSignOut }: {
  studentAuth: boolean
  signedIn: boolean
  onSignOut: () => void
}) {
  const [open, setOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const navigate = useNavigate()
  async function signOut() {
    if (signingOut) return
    setSigningOut(true)
    setSignOutError('')
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (!response.ok) throw new Error()
      onSignOut()
      navigate('/login', { replace: true })
    } catch {
      setSignOutError('Could not log out. Try again.')
    } finally {
      setSigningOut(false)
    }
  }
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
        <Link className="button primary nav-cta" to={studentAuth && signedIn ? '/dashboard' : '/start'}>{studentAuth && signedIn ? 'Dashboard' : 'Get Started'}</Link>
      </nav>
    </div></header>
    <main id="main" tabIndex={-1}><Outlet /></main>
    <footer className="site-footer"><div className="wrap footer-row"><div><Brand /><p>Economics Beyond the Classroom</p></div><nav aria-label="Footer"><Link to="/learn">Courses</Link><Link to="/dashboard">Dashboard</Link>{studentAuth ? signedIn
      ? <button className="text-link" disabled={signingOut} onClick={signOut}>{signingOut ? 'Logging out…' : 'Log out'}</button>
      : <Link to="/login">Student login</Link>
      : <Link to="/start">Student setup</Link>}</nav></div>{signOutError && <p className="wrap" role="alert">{signOutError}</p>}<div className="wrap footer-bottom">EconHub · Built for Economics students in Nigeria</div></footer>
  </>
}
