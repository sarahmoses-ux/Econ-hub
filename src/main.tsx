import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { modules } from './data/modules'
import { Shell } from './layouts/Shell'
import { Home } from './pages/Home'
import { Dashboard, Setup } from './pages/Dashboard'
import { Catalog, CourseDetail, Missing } from './pages/Learn'
import { EquilibriumLesson } from './pages/EquilibriumLesson'
import { Library } from './pages/Library'
import { Lab } from './pages/Lab'
import { Prep } from './pages/Prep'
import { equilibriumLesson, scarcityLesson } from './features/equilibrium'
import type { LessonPath } from './features/equilibrium'
import { readProgress, saveProgress } from './services/progress'
import type { Progress } from './services/progress'
import { Lesson } from './pages/Lesson'
import { Preview } from './pages/Preview'
import { readStudent, saveStudent } from './services/student'
import type { Student } from './types'
import './styles.css'

function App() {
  const [student, setStudent] = useState(readStudent)
  const [progress, setProgress] = useState(readProgress)

  function updateProgress(update: (current: Progress) => Progress) {
    const next = update(readProgress())
    if (!saveProgress(next)) return false
    setProgress(next)
    return true
  }

  function completeLesson(path: LessonPath) {
    return updateProgress(current => current.completed.includes(path)
      ? current : { ...current, completed: [...current.completed, path] })
  }

  function updateStudent(next: Student) {
    if (!saveStudent(next)) return false
    setStudent(next)
    return true
  }

  return <HashRouter><Routes><Route element={<Shell />}>
    <Route index element={<Home />} />
    <Route path="/start" element={<Setup student={student} onSave={updateStudent} />} />
    <Route path="/dashboard" element={<Dashboard student={student} progress={progress} />} />
    <Route path="/learn" element={<Catalog student={student} />} />
    <Route path="/learn/:id" element={<CourseDetail />} />
    <Route path={scarcityLesson} element={<Lesson complete={progress.completed.includes(scarcityLesson)} onComplete={() => completeLesson(scarcityLesson)} />} />
    <Route path={equilibriumLesson} element={<EquilibriumLesson complete={progress.completed.includes(equilibriumLesson)} onComplete={() => completeLesson(equilibriumLesson)} />} />
    <Route path="/lab" element={<Lab />} />
    <Route path="/prep" element={<Prep onResult={score => updateProgress(current => ({ ...current, latestQuiz: score }))} />} />
    <Route path="/library" element={<Library />} />
    {modules.filter(module => module.path === "/pulse" || module.path === "/community").map(module => <Route key={module.path} path={module.path} element={<Preview path={module.path} />} />)}
    <Route path="*" element={<Missing />} />
  </Route></Routes></HashRouter>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
