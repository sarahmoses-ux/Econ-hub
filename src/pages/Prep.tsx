import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { equilibriumLesson, questions } from '../features/equilibrium'

export function Prep({ onResult }: { onResult: (score: number) => Promise<boolean> }) {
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
    <header className="page-heading"><span className="eyebrow">ECONPREP · INTRODUCTION TO ECONOMICS</span><h1>Market equilibrium quiz</h1><p>Five questions on demand, supply, and the price that clears a market.</p></header>
    {finished ? <section className="panel quiz-panel">
      <h2 tabIndex={-1} ref={heading}>Your score: {questions.length - missed.length} of {questions.length}</h2>
      {missed.length > 0 ? <>
        <h3>Topics to revise</h3>
        <ul className="plain-list">{missed.map(item => <li key={item.topic}><strong>{item.topic}.</strong> {item.explanation}</li>)}</ul>
      </> : <p>You answered every question correctly. Try shifting demand and supply together in EconLab and explain what happens to the equilibrium price.</p>}
      {saveFailed && <div><p role="alert">Your score could not be saved.</p><button className="button outline" disabled={saving} onClick={() => void saveScore(questions.length - missed.length)}>Retry saving score</button></div>}
      <div className="actions"><button className="button outline" onClick={restart}>Retake quiz</button><Link className="button outline" to={missed.length > 0 ? equilibriumLesson : '/lab'}>{missed.length > 0 ? 'Review the lesson' : 'Open EconLab'}</Link><Link className="button primary" to="/dashboard">View dashboard</Link><Link className="button outline" to="/library?q=Market+equilibrium">Open revision materials</Link></div>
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
