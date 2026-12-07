import { FileText, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MaterialEditor } from '../components/MaterialEditor'
import { MaterialUpload } from '../components/MaterialUpload'
import { courseLabel, courses, universities } from '../data/curriculum'
import { guides } from '../data/guides'
import type { LibraryMaterial, LibraryResponse } from '../features/library'
import { levels } from '../types'

export function Library() {
  const [params, setParams] = useSearchParams()
  const [library, setLibrary] = useState<LibraryResponse>({ canPublish: false, materials: [] })
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [status, setStatus] = useState('')
  const query = params.get('q') ?? ''
  const level = params.get('level') ?? ''
  const course = params.get('course') ?? ''
  const university = params.get('university') ?? ''

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/library', { signal: controller.signal })
        if (!response.headers.get('Content-Type')?.includes('application/json')) {
          throw new Error('Open the hosted site to see shared uploads.')
        }
        const payload = await response.json()
        if (!response.ok) throw new Error(payload.error)
        setLibrary(payload)
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : 'Shared materials are unavailable.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [])

  function filter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'level') next.delete('course')
    setParams(next, { replace: true })
  }

  function onPublish(material: LibraryMaterial) {
    setLibrary(current => ({ ...current, materials: [material, ...current.materials] }))
    setParams({}, { replace: true })
    setUploading(false)
    setStatus(`Published ${material.title}.`)
  }

  function onUpdate(updated: LibraryMaterial) {
    setLibrary(current => ({ ...current, materials: current.materials.map(item => item.id === updated.id ? updated : item) }))
    setStatus(`Saved changes to ${updated.title}.`)
  }

  const courseName = (id: string) => {
    const item = courses.find(course => course.id === id)
    return item ? courseLabel(item) : id
  }
  function matches(item: Pick<LibraryMaterial, 'level' | 'course' | 'university' | 'title' | 'topic'>) {
    return (!level || item.level === level) && (!course || item.course === course) &&
      (!university || item.university === 'all' || item.university === university) &&
      `${item.title} ${item.topic} ${courseName(item.course)}`.toLowerCase().includes(query.trim().toLowerCase())
  }
  const materials = library.materials.filter(matches)
  const matchingGuides = guides.filter(matches)

  return <div className="wrap section">
    <header className="page-heading section-row"><div><span className="eyebrow">ECONLIBRARY</span><h1>Economics study materials</h1><p>Find study guides and course materials by university, level, and course.</p></div>
      {library.canPublish && <button className="button primary" aria-expanded={uploading} onClick={() => setUploading(!uploading)}>{uploading ? 'Close upload' : 'Upload material'}</button>}
    </header>
    {status && <p role="status">{status}</p>}
    {uploading && <MaterialUpload onPublish={onPublish} />}
    <div className="filters library-filters">
      <label className="search"><Search size={20} /><input aria-label="Search materials" placeholder="Search titles or topics" value={query} onChange={event => filter('q', event.target.value)} /></label>
      <label className="filter-label">University<select value={university} onChange={event => filter('university', event.target.value)}><option value="">All universities</option>{universities.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label className="filter-label">Level<select value={level} onChange={event => filter('level', event.target.value)}><option value="">All levels</option>{levels.map(item => <option key={item} value={item}>{item} level</option>)}</select></label>
      <label className="filter-label">Course<select value={course} onChange={event => filter('course', event.target.value)}><option value="">All courses</option>{courses.filter(item => !level || String(item.level) === level).map(item => <option key={item.id} value={item.id}>{courseLabel(item)}</option>)}</select></label>
    </div>
    {loading && <p role="status">Loading shared materials…</p>}
    {loadError && <p role="status">{loadError}</p>}
    <p className="result-count" aria-live="polite">{materials.length + matchingGuides.length} matching materials</p>
    <div className="library-results">
      {matchingGuides.map(guide => <article className="panel library-material" key={guide.title}>
        <FileText size={23} /><div><h2>{guide.title}</h2><p>{guide.level} level · {courseName(guide.course)} · {guide.topic}</p>
          <details><summary>Read resource</summary>
            {guide.reading.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <ul className="plain-list">{guide.next.map(item => <li key={item.path}><Link className="text-link" to={item.path}>{item.label}</Link></li>)}</ul>
          </details>
        </div>
      </article>)}
      {materials.map(item => <article className="panel library-material" key={item.id}>
        <FileText size={23} /><div><h2>{item.title}</h2><p>{item.university === 'all' ? 'All universities' : universities.find(university => university.id === item.university)?.name} · {item.level} level · {courseName(item.course)}{item.topic ? ` · ${item.topic}` : ''}</p>
          {item.visibility === 'unpublished'
            ? <p>Unpublished</p>
            : <a className="text-link" href={`/api/library/${item.id}`} aria-label={`Download ${item.title} PDF`}>Download PDF</a>}
          {library.canPublish && <MaterialEditor material={item} onSave={onUpdate} />}
        </div>
      </article>)}
    </div>
  </div>
}
