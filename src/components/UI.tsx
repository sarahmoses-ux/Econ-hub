import { courseLabel } from '../data/curriculum'
import { BookOpen, Calculator, ChartNoAxesCombined, GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Course } from '../types'

export function Brand() {
  return <Link className="brand" to="/"><span className="brand-icon"><GraduationCap size={24} /></span>Econ<span>Hub</span></Link>
}

export function CourseCard({ course }: { course: Course }) {
  const Icon = { green: BookOpen, gold: Calculator, blue: ChartNoAxesCombined }[course.theme]
  return <article className="course-card">
    <div className={`course-art ${course.theme}`}><Icon size={42} strokeWidth={1.5} /><span>{course.level} Level</span></div>
    <div className="course-body"><h3><Link to={`/learn/${course.id}`}>{courseLabel(course)}</Link></h3><p>{course.description}</p><Link className="text-link" to={`/learn/${course.id}`}>View course</Link></div>
  </article>
}
