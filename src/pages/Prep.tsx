import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { courseLabel, coursesFor } from '../data/curriculum'
import { experimentPath, experiments } from '../data/experiments'
import { quizzes, quizPath } from '../data/quizzes'
import type { Student } from '../types'

type SaveResult = (score: number) => Promise<boolean>

export function Prep({ onResult, student }: { onResult: SaveResult; student: Student }) {
  const [params] = useSearchParams()
  const available = coursesFor(student.university)
  const topic = params.get('topic')
  const active = quizzes.find(quiz => quiz.id === topic && available.some(course => course.id === quiz.course))
  const selectedCourse = active && available.find(course => course.id === active.course)
  if (active && selectedCourse) {
    return <QuizAttempt key={active.id} quiz={active} label={courseLabel(selectedCourse)} onResult={onResult} />
  }

  const withQuizzes = available.filter(course => quizzes.some(quiz => quiz.course === course.id))
  return <div className="wrap section narrow">
    <header className="page-heading"><span className="eyebrow">ECONPREP</span><h1>Choose a quiz topic</h1>
      <p>Pick a topic from your course to practise. You’ll get an explanation after each answer.</p>
      {topic && <p role="status">That quiz is unavailable for your university. Choose an available topic below.</p>}
    </header>
    <div className="community-threads">{withQuizzes.map(course => <section key={course.id} className="panel">
      <h2>{courseLabel(course)}</h2><p>{course.level} level</p>
      <ul className="topic-list prep-topic-list">{quizzes.filter(quiz => quiz.course === course.id).map(quiz => <li key={quiz.id}>
        <Link className="text-link" to={quizPath(quiz.id)}>{quiz.title}</Link><small>{quiz.questions.length} questions</small>
      </li>)}</ul>
    </section>)}</div>
  </div>
}

function QuizAttempt({ quiz, label, onResult }: { quiz: typeof quizzes[number]; label: string; onResult: SaveResult }) {
  const { questions } = quiz
  const experiment = experiments.find(item => 'quiz' in item && item.quiz === quiz.id)
  const [answers, setAnswers] = useState<number[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const nextButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const index = answers.length
  const finished = index === questions.length
  const question = questions[index]

  useEffect(() => {
    if (index > 0) heading.current?.focus()
  }, [index])

  useEffect(() => {
    if (checked) nextButton.current?.focus()
  }, [checked])

  async function saveScore(score: number) {
    setSaving(true)
    setSaveFailed(!await onResult(score))
    setSaving(false)
  }

  async function advance() {
    if (selected === null || !checked || saving) return
    const next = [...answers, selected]
    if (next.length === questions.length) {
      const score = questions.filter((item, position) => item.answer === next[position]).length
      await saveScore(score)
    }
    setAnswers(next)
    setSelected(null)
    setChecked(false)
  }

  function restart() {
    setAnswers([])
    setSelected(null)
    setChecked(false)
    setSaveFailed(false)
    heading.current?.focus()
  }

  const missed = finished ? questions.filter((item, position) => item.answer !== answers[position]) : []

  return <div className="wrap section narrow">
    <header className="page-heading"><span className="eyebrow">ECONPREP · {label}</span><h1>{quiz.title} quiz</h1><p>{questions.length} practice questions</p><Link className="text-link" to="/prep">Choose a different topic</Link></header>
    {finished ? <section className="panel quiz-panel">
      <h2 tabIndex={-1} ref={heading}>Your score: {questions.length - missed.length} of {questions.length}</h2>
      {missed.length > 0 ? <>
        <h3>Topics to revise</h3>
        <ul className="plain-list">{missed.map(item => <li key={item.topic}><strong>{item.topic}.</strong> {item.explanation}</li>)}</ul>
      </> : <p>You answered every question correctly.</p>}
      {saveFailed && <div><p role="alert">Your score could not be saved.</p><button className="button outline" disabled={saving} onClick={() => void saveScore(questions.length - missed.length)}>Retry saving score</button></div>}
      <div className="actions"><button className="button outline" onClick={restart}>Retake quiz</button><Link className="button outline" to={quiz.review}>Review this topic</Link>{experiment && <Link className="button outline" to={experimentPath(experiment.id)}>Run the matching experiment</Link>}<Link className="button primary" to="/dashboard">View dashboard</Link><Link className="button outline" to="/prep">Choose another topic</Link></div>
    </section> : <section className="panel quiz-panel">
      <h2 tabIndex={-1} ref={heading}>Question {index + 1} of {questions.length}</h2>
      <fieldset className="quiz-options">
        <legend>{question.prompt}</legend>
        {question.options.map((option, position) => <label key={option}>
          <input type="radio" name="answer" checked={selected === position} disabled={checked} onChange={() => setSelected(position)} />{option}
        </label>)}
      </fieldset>
      {checked && <div className="quiz-feedback" role="status"><strong>{selected === question.answer ? 'Correct' : 'Incorrect'}</strong><p>{question.explanation}</p></div>}
      <div className="actions">{checked
        ? <button className="button primary" ref={nextButton} onClick={advance} disabled={saving}>{saving ? 'Saving…' : index + 1 === questions.length ? 'See results' : 'Next question'}</button>
        : <button className="button primary" disabled={selected === null} onClick={() => setChecked(true)}>Check answer</button>}</div>
    </section>}
  </div>
}
