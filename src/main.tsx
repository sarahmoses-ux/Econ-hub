import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { modules } from './data/modules'
import { Shell } from './layouts/Shell'
import { Home } from './pages/Home'
import { Dashboard, Setup } from './pages/Dashboard'
import { Catalog, CourseDetail, Missing } from './pages/Learn'
import { Lesson } from './pages/Lesson'
import { Preview } from './pages/Preview'
import { readStudent, saveStudent } from './services/student'
import type { Student } from './types'
import './styles.css'

function App() {
  const [student, setStudent] = useState(readStudent)
  function updateStudent(next: Student) {
    if (!saveStudent(next)) return false
    setStudent(next)
    return true
  }

  return <HashRouter><Routes><Route element={<Shell />}>
    <Route index element={<Home />} />
    <Route path="/start" element={<Setup student={student} onSave={updateStudent} />} />
    <Route path="/dashboard" element={<Dashboard student={student} />} />
    <Route path="/learn" element={<Catalog student={student} />} />
    <Route path="/learn/:id" element={<CourseDetail />} />
    <Route path="/learn/introduction/scarcity" element={<Lesson />} />
    {modules.slice(1).map(module => <Route key={module.path} path={module.path} element={<Preview path={module.path} />} />)}
    <Route path="*" element={<Missing />} />
  </Route></Routes></HashRouter>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
