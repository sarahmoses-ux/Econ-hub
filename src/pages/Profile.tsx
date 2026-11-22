import { useState } from 'react'
import { Link } from 'react-router-dom'
import { universities } from '../data/curriculum'
import { equilibriumLesson, questions, scarcityLesson } from '../features/equilibrium'
import type { Progress } from '../services/progress'
import type { Student } from '../types'

const lessons = [
  { path: scarcityLesson, title: 'Scarcity and opportunity cost' },
  { path: equilibriumLesson, title: 'Demand, supply, and market equilibrium' },
] as const

export function Profile({ student, progress, synced, importLocal }: { student: Student; progress: Progress; synced: boolean; importLocal?: () => Promise<boolean> }) {
  const [importing, setImporting] = useState(false)
  const [importStatus, setImportStatus] = useState('')
  async function importBrowserData() {
    if (!importLocal || importing) return
    setImporting(true)
    setImportStatus(await importLocal() ? 'Browser progress imported.' : 'Import failed. Please try again.')
    setImporting(false)
  }
  const university = universities.find(item => item.id === student.university)
  return <div className="wrap section">
    <header className="page-heading section-row profile-heading"><div><span className="eyebrow">STUDENT WORKSPACE</span><h1>{student.name ? `${student.name}’s profile` : 'Student profile'}</h1><p>Review your academic details and learning activity saved {synced ? 'to your account' : 'in this browser'}.</p></div><Link className="button outline" to="/settings">Edit settings</Link></header>
    <div className="detail-grid">
      <section className="panel"><h2>Academic details</h2><dl className="profile-details">
        <div><dt>Name</dt><dd>{student.name || 'Add a name in settings'}</dd></div>
        <div><dt>University</dt><dd>{university?.name}</dd></div>
        <div><dt>Academic level</dt><dd>{student.level} level</dd></div>
      </dl></section>
      <section className="panel"><h2>Learning progress</h2>
        <p>Introduction to Economics · {progress.completed.length} of {lessons.length} lessons completed</p>
        <ul className="topic-list profile-lessons">{lessons.map(lesson => <li key={lesson.path}><Link className="text-link" to={lesson.path}>{lesson.title}</Link><small>{progress.completed.includes(lesson.path) ? 'Completed' : 'To do'}</small></li>)}</ul>
        <h2>Latest quiz</h2>
        <p>{progress.latestQuiz === null ? 'No quiz attempts yet.' : `Market equilibrium · ${progress.latestQuiz} of ${questions.length} correct`}</p>
        <Link className="button outline" to="/prep">{progress.latestQuiz === null ? 'Take quiz' : 'Retake quiz'}</Link>
      </section>
    </div>
    {importLocal && <div className="actions"><button className="button outline" disabled={importing} onClick={importBrowserData}>{importing ? 'Importing…' : 'Import my previous browser data'}</button></div>}
    {importStatus && <p role="status">{importStatus}</p>}
    <div className="actions"><Link className="button outline" to="/dashboard">Back to dashboard</Link></div>
  </div>
}
