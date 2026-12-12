import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Link, Route, Routes } from 'react-router-dom'
import { Shell } from './layouts/Shell'
import { Home } from './pages/Home'
import { Dashboard, Setup } from './pages/Dashboard'
import { Catalog, CourseDetail, Missing } from './pages/Learn'
import { EquilibriumLesson } from './pages/EquilibriumLesson'
import { Library } from './pages/Library'
import { Lab } from './pages/Lab'
import { Prep } from './pages/Prep'
import { equilibriumLesson, scarcityLesson } from './features/equilibrium'
import { Lesson } from './pages/Lesson'
import { Community } from './pages/Community'
import { Profile } from './pages/Profile'
import { StudentAuth } from './pages/StudentAuth'
import { Pulse } from './pages/Pulse'
import { useAccount } from './services/account'
import './styles.css'

function App() {
  const { student, progress, mode, update, retry, importLocal, emailAuth } = useAccount()
  const needsAccount = mode !== 'account' && mode !== 'local'
  const accountStatus = <>
      {mode === 'loading' && <p role="status">Loading your student workspace…</p>}
      {mode === 'signed-out' && <div className="actions">{emailAuth
        ? <><Link className="button primary" to="/login">Log in</Link><Link className="button outline" to="/signup">Sign up</Link></>
        : <a className="button primary" href="/signin-with-chatgpt?returnTo=%2F" target="_top">Sign in with ChatGPT</a>}</div>}
      {mode === 'unavailable' && <><p role="alert">Your student workspace could not be loaded.</p><div className="actions"><button className="button outline" onClick={retry}>Try again</button></div></>}
    </>
  const accountNotice = needsAccount && <section className="wrap section narrow">
    <h1>EconHub</h1>
    {accountStatus}
  </section>
  const synced = mode === 'account'

  return <HashRouter><Routes><Route element={<Shell studentAuth={emailAuth} signedIn={synced} onSignOut={retry} />}>
    <Route path="/login" element={<StudentAuth key="login" signedIn={mode === 'account'} onVerified={retry} />} />
    <Route path="/signup" element={<StudentAuth key="signup" signup signedIn={mode === 'account'} onVerified={retry} />} />
    <Route index element={<Home />} />
    <Route path="/start" element={needsAccount ? <section className="wrap section narrow">
      <header className="page-heading">
        <h1>Get started with EconHub</h1>
        <p>Explore Economics courses for your university level and save your progress in your student workspace.</p>
      </header>
      <div className="panel">{accountStatus}</div>
      <p><Link className="text-link" to="/learn">Explore courses</Link></p>
    </section> : <Setup student={student} onSave={student => update({ action: 'profile', student })} synced={synced} />} />
    <Route path="/dashboard" element={accountNotice || <Dashboard student={student} progress={progress} />} />
    <Route path="/learn" element={<Catalog student={accountNotice ? { name: '', university: 'mcpherson', level: 100 } : student} />} />
    <Route path="/learn/:id" element={<CourseDetail />} />
    <Route path={scarcityLesson} element={<Lesson complete={!accountNotice && progress.completed.includes(scarcityLesson)} onComplete={() => update({ action: 'lesson', path: scarcityLesson })} />} />
    <Route path={equilibriumLesson} element={<EquilibriumLesson complete={!accountNotice && progress.completed.includes(equilibriumLesson)} onComplete={() => update({ action: 'lesson', path: equilibriumLesson })} />} />
    <Route path="/lab" element={<Lab />} />
    <Route path="/prep" element={<Prep student={student} onResult={score => update({ action: 'quiz', score })} />} />
    <Route path="/library" element={<Library />} />
    <Route path="/pulse" element={<Pulse />} />
    <Route path="/community" element={<Community />} />
    <Route path="/profile" element={accountNotice || <Profile student={student} progress={progress} synced={synced} importLocal={importLocal} />} />
    <Route path="/settings" element={accountNotice || <Setup student={student} onSave={student => update({ action: 'profile', student })} synced={synced} settings />} />
    <Route path="*" element={<Missing />} />
  </Route></Routes></HashRouter>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
