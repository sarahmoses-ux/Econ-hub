import type { Student } from '../types'
import { levels } from '../types'
import { universities } from '../data/curriculum'

const key = 'econhub-student'
export function readStudent(): Student {
  const fallback: Student = { name: '', university: 'mcpherson', level: 100 }
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (value && typeof value.name === 'string' && levels.includes(value.level) &&
      universities.some(university => university.id === value.university)) return value
  } catch { /* Storage may be unavailable. */ }
  return fallback
}

export function saveStudent(student: Student) {
  try {
    localStorage.setItem(key, JSON.stringify(student))
    return true
  } catch {
    return false
  }
}
