import { useEffect, useRef, useState } from 'react'
import type { LessonPath } from '../features/equilibrium'
import type { Student } from '../types'
import { readProgress, saveProgress } from './progress'
import type { Progress } from './progress'
import { readStudent, saveStudent } from './student'

type Snapshot = { student: Student; progress: Progress }
type Mode = 'loading' | 'account' | 'local' | 'signed-out' | 'unavailable'
type Update = { action: 'profile'; student: Student }
  | { action: 'lesson'; path: LessonPath }
  | { action: 'quiz'; score: number }
  | ({ action: 'import' } & Snapshot)

export function useAccount() {
  const [snapshot, setSnapshot] = useState(() => ({ student: readStudent(), progress: readProgress() }))
  const [mode, setMode] = useState<Mode>('loading')
  const [attempt, setAttempt] = useState(0)
  const queue = useRef(Promise.resolve())
  const [legacy, setLegacy] = useState(() => {
    try {
      return localStorage.getItem('econhub-student') !== null || localStorage.getItem('econhub-progress') !== null
    } catch {
      return false
    }
  })

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch('/api/account', { signal: controller.signal })
        const isJson = response.headers.get('Content-Type')?.includes('application/json')
        if (!isJson && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
          setMode('local')
        } else if (response.status === 401) {
          setMode('signed-out')
        } else if (isJson && response.ok) {
          const data: Snapshot = await response.json()
          if (controller.signal.aborted) return
          setSnapshot(data)
          setMode('account')
        } else {
          setMode('unavailable')
        }
      } catch {
        if (!controller.signal.aborted) setMode('unavailable')
      }
    }
    void load()
    return () => controller.abort()
  }, [attempt])

  function update(change: Update): Promise<boolean> {
    if (mode === 'local') {
      if (change.action === 'profile') {
        if (!saveStudent(change.student)) return Promise.resolve(false)
        setSnapshot(current => ({ ...current, student: change.student }))
      } else if (change.action === 'lesson' || change.action === 'quiz') {
        const current = readProgress()
        const progress = change.action === 'quiz'
          ? { ...current, latestQuiz: change.score }
          : { ...current, completed: [...new Set([...current.completed, change.path])] }
        if (!saveProgress(progress)) return Promise.resolve(false)
        setSnapshot(value => ({ ...value, progress }))
      }
      return Promise.resolve(true)
    }
    if (mode !== 'account') return Promise.resolve(false)

    const result = queue.current.then(async () => {
      try {
        const response = await fetch('/api/account', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(change),
        })
        if (!response.ok) return false
        setSnapshot(await response.json())
        if (change.action === 'import') setLegacy(false)
        return true
      } catch {
        return false
      }
    })
    queue.current = result.then(() => {})
    return result
  }

  function retry() {
    setMode('loading')
    setAttempt(value => value + 1)
  }

  return {
    ...snapshot, mode, retry, update,
    importLocal: mode === 'account' && legacy
      ? () => update({ action: 'import', student: readStudent(), progress: readProgress() })
      : undefined,
  }
}
