import { BookOpen, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CourseCard } from '../components/UI'
import { courseLabel, courses, coursesFor } from '../data/curriculum'
import { quizzes, quizPath } from '../data/quizzes'
import { equilibriumLesson, scarcityLesson } from '../features/equilibrium'
import { levels } from '../types'
import type { Student } from '../types'

export function Catalog({ student }: { student: Student }) {
  const [level, setLevel] = useState<string>('all')
  const [query, setQuery] = useState('')
  const filtered = coursesFor(student.university).filter(course =>
    (level === 'all' || String(course.level) === level) &&
    (courseLabel(course) + ' ' + course.topics.join(' ')).toLowerCase().replace(/\s/g, '').includes(query.toLowerCase().replace(/\s/g, '')))
  return <div className="wrap section">
    <div className="page-heading"><span className="eyebrow">ECONLEARN</span><h1>Economics course catalog</h1><p>Explore illustrative course outlines by academic level. Start with the two lessons in Introduction to Economics.</p></div>
    <div className="filters"><label className="search"><Search size={20} /><input aria-label="Search courses or topics" placeholder="Search courses or topics" value={query} onChange={event => setQuery(event.target.value)} /></label>
    <label className="filter-label">Academic level<select value={level} onChange={event => setLevel(event.target.value)}><option value="all">All levels</option>{levels.map(item => <option key={item} value={item}>{item} level</option>)}</select></label></div>
    <p className="result-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'course' : 'courses'}</p>
    {filtered.length ? <div className="course-grid">{filtered.map(course => <CourseCard course={course} key={course.id} />)}</div> : <div className="panel"><h2>No matching courses</h2><p>Try a different term or choose another academic level.</p><button className="button outline" onClick={() => { setQuery(''); setLevel('all') }}>Clear filters</button></div>}
  </div>
}

export function CourseDetail() {
  const { id } = useParams()
  const course = courses.find(item => item.id === id)
  if (!course) return <Missing />
  const practice = quizzes.filter(quiz => quiz.course === course.id)
  return <div className="wrap section">
    <Link className="text-link" to="/learn">Course catalog</Link>
    <div className="page-heading"><span className="eyebrow">{course.level} LEVEL · ECONLEARN</span><h1>{courseLabel(course)}</h1><p>{course.description}</p></div>
    {course.code && <div className="actions section-heading"><Link className="button outline" to={`/library?level=${course.level}&course=${course.id}`}>Browse course materials</Link></div>}
    <div className="detail-grid"><section className="panel"><h2>Course topics</h2><ul className="topic-list">{course.topics.map((topic, index) => <li key={topic}><BookOpen size={20} /><span>{topic}</span>{course.id === 'introduction' ? <Link className="text-link" to={index === 0 ? scarcityLesson : equilibriumLesson}>Read lesson</Link> : <small>Outline</small>}</li>)}</ul></section>
    <aside className="panel"><h2>Learning objectives</h2><ul className="plain-list">{course.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul></aside></div>
    {practice.length > 0 && <section className="panel experiment-followup"><h2>Practise by topic</h2>
      <ul className="topic-list prep-topic-list">{practice.map(quiz => <li key={quiz.id}><Link className="text-link" to={quizPath(quiz.id)}>{quiz.title}</Link><small>{quiz.questions.length} questions</small></li>)}</ul>
    </section>}
  </div>
}

export function Missing() {
  return <div className="wrap section"><h1>Page unavailable</h1><p>Choose a course from the catalog to continue.</p><Link className="button primary" to="/learn">Browse courses</Link></div>
}
