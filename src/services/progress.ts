import { lessonPaths, questions } from '../features/equilibrium'
import type { LessonPath } from '../features/equilibrium'

export type Progress = { completed: LessonPath[]; latestQuiz: number | null }
const key = 'econhub-progress'

export function readProgress(): Progress {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    return {
      completed: lessonPaths.filter(path => Array.isArray(value?.completed) && value.completed.includes(path)),
      latestQuiz: Number.isInteger(value?.latestQuiz) && value.latestQuiz >= 0 &&
        value.latestQuiz <= questions.length ? value.latestQuiz : null,
    }
  } catch {
    return { completed: [], latestQuiz: null }
  }
}

export function saveProgress(progress: Progress): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}
