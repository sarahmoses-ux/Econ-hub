import { useState } from 'react'

export function LessonCompletion({ complete, onComplete }: { complete: boolean; onComplete: () => boolean }) {
  const [failed, setFailed] = useState(false)
  return <div>
    {complete
      ? <p role="status">Lesson completed</p>
      : <button className="button primary" onClick={() => setFailed(!onComplete())}>Mark lesson complete</button>}
    {failed && !complete && <p role="alert">Progress could not be saved in this browser. Try again.</p>}
  </div>
}
