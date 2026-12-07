import { equilibriumLesson, scarcityLesson } from '../features/equilibrium'

export const experiments = [
  { id: 'scarcity', title: 'Scarcity and opportunity cost', description: 'Allocate one hour between printed handouts and bound notes.', lesson: scarcityLesson, quiz: 'scarcity' },
  { id: 'demand-supply', title: 'Demand and supply', description: 'Change the price and market conditions to find a shortage or surplus.', lesson: equilibriumLesson, quiz: 'demand-supply' },
  { id: 'equilibrium', title: 'Market equilibrium', description: 'Shift the curves and find the price and quantity that clear the market.', lesson: equilibriumLesson, quiz: 'equilibrium' },
  { id: 'elasticity', title: 'Price elasticity of demand', description: 'Use the midpoint method to measure how strongly buyers respond to price changes.' },
] as const

export type Experiment = typeof experiments[number]

export function experimentPath(id: Experiment['id']) {
  return `/lab?topic=${id}`
}
