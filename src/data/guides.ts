import { equilibriumLesson, scarcityLesson } from '../features/equilibrium'

export const guides = [
  {
    title: 'Market equilibrium revision guide', university: 'all', level: '100',
    course: 'introduction', topic: 'Market equilibrium',
    reading: [
      'Find equilibrium by setting quantity demanded equal to quantity supplied. For Qd = 100 − 2P and Qs = 20 + 2P, P = 20 and Q = 60. When P is measured in hundreds of naira, the price is ₦2,000 per bag.',
      'With the other curve fixed, a rise in demand raises price and quantity. A rise in supply lowers price and raises quantity. A price below equilibrium creates a shortage if buyers want more than sellers offer.',
    ],
    next: [{ path: equilibriumLesson, label: 'Worked equilibrium lesson' }, { path: '/prep?topic=equilibrium', label: 'Equilibrium practice quiz' }],
  },
  {
    title: 'Scarcity and opportunity cost study guide', university: 'all', level: '100',
    course: 'introduction', topic: 'Scarcity and opportunity cost',
    reading: [
      'Scarcity means people face competing uses for limited resources. To find the opportunity cost, rank your alternatives and identify the most valuable option you gave up.',
      'Consider a student with one free hour who chooses a tutorial over a paid shift and a football match. If the shift was their next choice, the benefit they would have received from the shift is the opportunity cost.',
    ],
    next: [{ path: scarcityLesson, label: 'Worked opportunity-cost lesson' }, { path: '/prep?topic=scarcity', label: 'Opportunity-cost quiz' }],
  },
  {
    title: 'Demand and supply reading list', university: 'all', level: '100',
    course: 'introduction', topic: 'Demand and supply',
    reading: [
      'Start with the lesson’s section on movements and shifts. Write down one event that changes quantity demanded along a curve and one event that shifts the entire curve.',
      'Then open the maize market experiment. Raise supply while keeping demand fixed and compare your predicted price and quantity with the result.',
    ],
    next: [{ path: equilibriumLesson, label: 'Demand and supply lesson' }, { path: '/lab?topic=demand-supply', label: 'Maize market experiment' }, { path: '/prep?topic=demand-supply', label: 'Demand and supply quiz' }],
  },
]
