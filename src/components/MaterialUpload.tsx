import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { courseLabel, coursesFor, universities } from '../data/curriculum'
import { publishMaterial } from '../features/library'
import type { LibraryMaterial } from '../features/library'
import { levels } from '../types'

export function MaterialUpload({ onPublish }: { onPublish: (material: LibraryMaterial) => void }) {
  const [university, setUniversity] = useState('mcpherson')
  const [level, setLevel] = useState('100')
  const [course, setCourse] = useState('')
  const [draft, setDraft] = useState<FormData | null>(null)
  const [fileUrl, setFileUrl] = useState('')
  const [error, setError] = useState('')
  const [publishing, setPublishing] = useState(false)
  const availableCourses = coursesFor(university).filter(item => String(item.level) === level)
  const selected = availableCourses.find(item => item.id === course)

  useEffect(() => {
    const file = draft?.get('file')
    if (!(file instanceof File)) {
      setFileUrl('')
      return
    }
    const url = URL.createObjectURL(new Blob([file], { type: 'application/pdf' }))
    setFileUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [draft])

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const file = form.get('file')
    if (!(file instanceof File) || file.size > 10 * 1024 * 1024 ||
      !file.name.toLowerCase().endsWith('.pdf') || await file.slice(0, 5).text() !== '%PDF-') {
      setError('Choose a valid PDF of 10 MB or smaller.')
      return
    }
    setError('')
    setDraft(form)
  }

  async function publish() {
    if (!draft || publishing) return
    setPublishing(true)
    setError('')
    try {
      onPublish(await publishMaterial(draft))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The material could not be published.')
    } finally {
      setPublishing(false)
    }
  }

  return <section className="panel library-upload" aria-label="Upload material">
    <h2>{draft ? 'Review material' : 'Upload material'}</h2>
    <form className="setup-form" onSubmit={prepare} hidden={Boolean(draft)}>
      <label>Title<input name="title" maxLength={120} required /></label>
      <div className="upload-fields">
        <label>University<select name="university" value={university} onChange={event => { setUniversity(event.target.value); setCourse('') }}>
          <option value="all">All universities</option>{universities.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Academic level<select name="level" value={level} onChange={event => { setLevel(event.target.value); setCourse('') }}>
          {levels.map(item => <option key={item} value={item}>{item} level</option>)}
        </select></label>
        <label>Course<select name="course" value={course} onChange={event => setCourse(event.target.value)} required>
          <option value="">Choose a course</option>{availableCourses.map(item => <option key={item.id} value={item.id}>{courseLabel(item)}</option>)}
        </select></label>
        <label>Topic (optional)<select key={course} name="topic" disabled={!selected}>
          <option value="">Entire course</option>{selected?.topics.map(topic => <option key={topic}>{topic}</option>)}
        </select></label>
      </div>
      <label>PDF file <small>Up to 10 MB</small><input type="file" name="file" accept=".pdf,application/pdf" required /></label>
      <label className="permission-check"><input type="checkbox" name="authorized" value="yes" required />I own this material or have permission to share it.</label>
      <button className="button primary">Review upload</button>
    </form>
    {draft && <div>
      <p><strong>{String(draft.get('title'))}</strong></p>
      <p>{university === 'all' ? 'All universities' : universities.find(item => item.id === university)?.name} · {level} level · {selected && courseLabel(selected)}{draft.get('topic') ? ` · ${draft.get('topic')}` : ''}</p>
      <div className="actions">
        {fileUrl && <a className="button outline" href={fileUrl} target="_blank" rel="noreferrer">Preview PDF in new tab</a>}
        <button className="button outline" disabled={publishing} onClick={() => { setDraft(null); setError('') }}>Edit details</button>
        <button className="button primary" disabled={publishing} onClick={publish}>{publishing ? 'Publishing…' : 'Publish material'}</button>
      </div>
    </div>}
    {error && <p role="alert">{error}</p>}
  </section>
}
