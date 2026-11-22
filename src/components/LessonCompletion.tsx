import { useState } from 'react'

export function LessonCompletion({ complete, onComplete }: { complete: boolean; onComplete: () => Promise<boolean> }) {
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  async function save() {
    setSaving(true)
    setFailed(!await onComplete())
    setSaving(false)
  }

  return <div>
    {complete
      ? <p role="status">Lesson completed</p>
      : <button className="button primary" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Mark lesson complete'}</button>}
    {failed && !complete && <p role="alert">Progress could not be saved. Try again.</p>}
  </div>
}
