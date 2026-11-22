import { BookOpen, GraduationCap, LayoutDashboard, Settings, UserRound } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CourseCard } from '../components/UI'
import { coursesFor, universities } from '../data/curriculum'
import { modules } from '../data/modules'
import { equilibriumLesson, lessonPaths, questions, scarcityLesson } from '../features/equilibrium'
import type { Progress } from '../services/progress'
import { levels } from '../types'
import type { Level, Student } from '../types'

export function Setup({ student, onSave, synced, settings = false }: { student: Student; onSave: (student: Student) => Promise<boolean>; synced: boolean; settings?: boolean }) {
  const [draft, setDraft] = useState(student)
  const [storageError, setStorageError] = useState(false)
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setStorageError(false)
    if (await onSave({ ...draft, name: draft.name.trim() })) navigate(settings ? '/profile' : '/dashboard')
    else { setStorageError(true); setSaving(false) }
  }

  return <div className="wrap section narrow"><header className="page-heading"><span className="eyebrow">STUDENT WORKSPACE</span><h1>{settings ? 'Learning settings' : 'Make EconHub yours'}</h1><p>Choose your university and level to personalize your dashboard. Your selections are saved {synced ? 'to your account' : 'in this browser'}.</p></header>
    <form className="panel setup-form" onSubmit={submit}>
      <label>First name <small>(optional)</small><input value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} maxLength={40} autoComplete="given-name" /></label>
      <label>University<select value={draft.university} onChange={event => setDraft({ ...draft, university: event.target.value })}>{universities.map(university => <option key={university.id} value={university.id}>{university.name}</option>)}</select></label>
      <label>Academic level<select value={draft.level} onChange={event => setDraft({ ...draft, level: Number(event.target.value) as Level })}>{levels.map(level => <option key={level} value={level}>{level} level</option>)}</select></label>
      {storageError && <p role="alert">Your settings could not be saved. Try again.</p>}
      <button className="button primary" disabled={saving}>{saving ? 'Saving…' : settings ? 'Save settings' : 'Save and open dashboard'}</button>
    </form>
  </div>
}

function jumpToSection(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault()
  const section = document.getElementById(event.currentTarget.hash.slice(1))
  section?.focus()
  section?.scrollIntoView({ block: 'start' })
}

export function Dashboard({ student, progress }: { student: Student; progress: Progress }) {
  const nextLesson = lessonPaths.find(path => !progress.completed.includes(path))
  const recommended = coursesFor(student.university).filter(course => course.level === student.level)
  const universityName = universities.find(university => university.id === student.university)?.name
  return <div className="workspace"><div className="wrap workspace-grid">
    <aside className="workspace-sidebar"><nav aria-label="Student workspace">
      <NavLink to="/dashboard" end><LayoutDashboard size={19} />Overview</NavLink>
      <a href="#my-courses" onClick={jumpToSection}><BookOpen size={19} />My Courses</a>
      {modules.map(module => <NavLink key={module.path} to={module.path}><module.icon size={19} />{module.name}</NavLink>)}
      <a href="#progress" onClick={jumpToSection}><GraduationCap size={19} />My Progress</a>
      <Link to="/profile"><UserRound size={19} />Profile</Link>
      <Link to="/settings"><Settings size={19} />Settings</Link>
    </nav></aside>
    <div className="workspace-content">
      <header className="dashboard-hero"><span className="eyebrow">{student.level} LEVEL · {universityName}</span><h1>Welcome{student.name ? `, ${student.name}` : ' to EconHub'}</h1><p>Pick a course for your level or explore a foundational Economics lesson.</p></header>
      <div className="dashboard-grid">
        <section className="panel"><span className="tile-icon"><BookOpen size={20} /></span><h2>Continue learning</h2>{nextLesson
          ? <><p>{nextLesson === scarcityLesson ? 'Scarcity and opportunity cost' : 'Demand, supply, and market equilibrium'}</p><Link className="button primary" to={nextLesson}>Open lesson</Link></>
          : <><p>Apply what you learned about demand and supply.</p><div className="actions"><Link className="button outline" to={equilibriumLesson}>Review lesson</Link><Link className="button primary" to="/lab">Open EconLab</Link></div></>}</section>
        <section id="progress" tabIndex={-1} className="panel"><span className="tile-icon"><GraduationCap size={21} /></span><h2>Learning progress</h2><p>{progress.completed.length} of {lessonPaths.length} available lessons completed</p><p>{progress.latestQuiz === null
          ? 'No quiz attempts yet'
          : `Latest equilibrium quiz: ${progress.latestQuiz} of ${questions.length} correct`}</p><Link className="button outline" to="/prep">{progress.latestQuiz === null ? 'Start quiz' : 'Retake quiz'}</Link></section>
      </div>
      <section id="my-courses" tabIndex={-1}><div className="section-heading"><h2>Courses for your level</h2><p>Explore the {student.level}-level course outlines.</p></div><div className="course-grid">{recommended.map(course => <CourseCard course={course} key={course.id} />)}</div></section>
      <section><div className="section-heading"><h2>Explore the workspace</h2></div><div className="module-grid">{modules.slice(1).map(module => <Link className="module-card" key={module.path} to={module.path}><span className="tile-icon"><module.icon size={21} /></span><h3>{module.name}</h3><p>{module.description}</p></Link>)}</div></section>
    </div>
  </div></div>
}
