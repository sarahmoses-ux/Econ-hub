export const levels = [100, 200, 300, 400] as const
export type Level = typeof levels[number]
export type Course = {
  id: string
  title: string
  code?: string
  level: Level
  description: string
  theme: 'green' | 'gold' | 'blue'
  topics: string[]
  objectives: string[]
}
export type Student = { name: string; university: string; level: Level }
