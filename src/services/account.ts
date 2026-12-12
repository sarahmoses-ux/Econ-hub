import { useEffect, useRef, useState } from 'react'
import type { LessonPath } from '../features/equilibrium'
import type { Student } from '../types'
import { readProgress, saveProgress } from './progress'
import type { Progress } from './progress'
import { readStudent, saveStudent } from './student'

declare const __ECONHUB_API_CONFIGURED__: boolean

type Snapshot = { student: Student; progress: Progress; auth?: 'email-otp' }
type Mode = 'loading' | 'account' | 'local' | 'signed-out' | 'unavailable'
type Update = { action: 'profile'; student: Student }
  | { action: 'lesson'; path: LessonPath }
  | { action: 'quiz'; score: number }
  | ({ action: 'import' } & Snapshot)

export function useAccount() {
  const [snapshot, setSnapshot] = useState(() => ({ student: readStudent(), progress: readProgress() }))
  const [mode, setMode] = useState<Mode>('loading')
  const [emailAuth, setEmailAuth] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const queue = useRef(Promise.resolve())
  const accountGeneration = useRef(0)
  const [legacy, setLegacy] = useState(() => {
    try {
      return localStorage.getItem('econhub-student') !== null || localStorage.getItem('econhub-progress') !== null
    } catch {
      return false
    }
  })

  useEffect(() => {
    const controller = new AbortController()
    const isLocalPreview = !__ECONHUB_API_CONFIGURED__ &&
      (import.meta.env.DEV || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname))
    async function load() {
      try {
        const response = await fetch('/api/account', { signal: controller.signal })
        if (controller.signal.aborted) return
        const isJson = response.headers.get('Content-Type')?.includes('application/json')
        if (response.status === 401) {
          const data = isJson ? await response.json() : null
          if (controller.signal.aborted) return
          setEmailAuth(data?.auth === 'email-otp')
          setMode('signed-out')
        } else if (isJson && response.ok) {
          const data: Snapshot = await response.json()
          if (controller.signal.aborted) return
          setSnapshot(data)
          setEmailAuth(data.auth === 'email-otp')
          setMode('account')
        } else if (!isJson && isLocalPreview) {
          setMode('local')
        } else {
          setMode('unavailable')
        }
      } catch {
        if (!controller.signal.aborted) setMode(isLocalPreview ? 'local' : 'unavailable')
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

    const generation = accountGeneration.current
    const result = queue.current.then(async () => {
      if (generation !== accountGeneration.current) return false
      try {
        const response = await fetch('/api/account', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(change),
        })
        if (!response.ok) return false
        const data: Snapshot = await response.json()
        if (generation !== accountGeneration.current) return false
        setSnapshot(data)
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
    accountGeneration.current += 1
    setMode('loading')
    setAttempt(value => value + 1)
  }

  return {
    ...snapshot, mode, retry, update, emailAuth,
    importLocal: mode === 'account' && legacy
      ? () => update({ action: 'import', student: readStudent(), progress: readProgress() })
      : undefined,
  }
}
