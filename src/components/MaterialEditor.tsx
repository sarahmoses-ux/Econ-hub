import { useState } from 'react'
import type { FormEvent } from 'react'
import { courseLabel, coursesFor, universities } from '../data/curriculum'
import type { LibraryMaterial } from '../features/library'
import { levels } from '../types'

export function MaterialEditor({ material, onSave }: {
  material: LibraryMaterial
  onSave: (updated: LibraryMaterial) => void
}) {
  const [university, setUniversity] = useState(material.university)
  const [level, setLevel] = useState(material.level)
  const [course, setCourse] = useState(material.course)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const available = coursesFor(university).filter(item => String(item.level) === level)
  const selected = available.find(item => item.id === course)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setSaving(true)
    setError('')
    try {
      const response = await fetch(`/api/library/${material.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })
      const updated = await response.json()
      if (!response.ok) throw new Error(updated.error ?? 'The changes could not be saved.')
      onSave(updated)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The changes could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return <details className="material-editor">
    <summary>Manage material</summary>
    <form className="setup-form" onSubmit={submit}>
      <label>Title<input name="title" required maxLength={120} defaultValue={material.title} /></label>
      <div className="upload-fields">
        <label>University<select name="university" value={university} onChange={event => { setUniversity(event.target.value); setCourse('') }}>
          <option value="all">All universities</option>{universities.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Academic level<select name="level" value={level} onChange={event => { setLevel(event.target.value); setCourse('') }}>
          {levels.map(item => <option key={item} value={item}>{item} level</option>)}
        </select></label>
        <label>Course<select name="course" value={course} onChange={event => setCourse(event.target.value)} required>
          <option value="">Choose a course</option>{available.map(item => <option key={item.id} value={item.id}>{courseLabel(item)}</option>)}
        </select></label>
        <label>Topic<select key={course} name="topic" defaultValue={course === material.course ? material.topic : ''} disabled={!selected}>
          <option value="">Entire course</option>{selected?.topics.map(topic => <option key={topic}>{topic}</option>)}
        </select></label>
      </div>
      <label>Visibility<select name="visibility" defaultValue={material.visibility ?? 'published'}>
        <option value="published">Published</option><option value="unpublished">Unpublished</option>
      </select></label>
      <button className="button primary" disabled={saving}>{saving ? 'Saving…' : 'Save material changes'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  </details>
}
