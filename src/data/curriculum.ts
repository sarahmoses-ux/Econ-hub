import type { Course } from '../types'

export const universities = [
  { id: 'mcpherson', name: 'McPherson University' },
  { id: 'other', name: 'Other Nigerian university' },
]

export const courses: Course[] = [
  { id: 'introduction', title: 'Introduction to Economics', level: 100, theme: 'green', description: 'Explore scarcity, choice, and the decisions that shape everyday life.', topics: ['Scarcity and opportunity cost', 'Demand and supply', 'Market equilibrium'], objectives: ['Explain how scarcity forces individuals and institutions to make choices.', 'Identify the opportunity cost of a decision.', 'Describe how buyers and sellers interact in markets.'] },
  { id: 'mathematics', title: 'Mathematics for Economists', level: 100, theme: 'gold', description: 'Build the mathematical toolkit behind economic models and analysis.', topics: ['Functions and graphs', 'Systems of equations', 'Differentiation'], objectives: ['Interpret the slope of a linear function.', 'Solve simultaneous equations in an economic model.'] },
  { id: 'statistics', title: 'Statistics for Economists', level: 100, theme: 'blue', description: 'Learn to summarize, interpret, and reason with economic data.', topics: ['Descriptive statistics', 'Probability', 'Sampling'], objectives: ['Summarize a dataset with measures of centre and spread.', 'Explain how a sample can inform a conclusion about a population.'] },
  { id: 'microeconomics', title: 'Microeconomic Theory', level: 200, theme: 'green', description: 'Study consumer decisions, firm behaviour, and market structure.', topics: ['Consumer choice', 'Production and costs', 'Market structure'], objectives: ['Compare market structures using their assumptions about competition.'] },
  { id: 'macroeconomics', title: 'Macroeconomic Theory', level: 200, theme: 'blue', description: 'Understand output, inflation, employment, and economic policy.', topics: ['National income', 'Inflation', 'Fiscal policy'], objectives: ['Distinguish nominal and real aggregate output.'] },
  { id: 'monetary', title: 'Monetary Economics', level: 300, theme: 'gold', description: 'Examine money, banking, and how central bank decisions reach households and firms.', topics: ['Money demand', 'Banking', 'Monetary transmission'], objectives: ['Describe a channel through which monetary policy affects spending.'] },
  { id: 'public-finance', title: 'Public Finance', level: 300, theme: 'green', description: 'Explore how governments raise revenue and allocate public resources.', topics: ['Public goods', 'Tax incidence', 'Government expenditure'], objectives: ['Explain what determines who bears the burden of a tax.'] },
  { id: 'development', title: 'Development Economics', level: 300, theme: 'blue', description: 'Investigate growth, poverty, and the institutions that shape development.', topics: ['Growth and development', 'Poverty measurement', 'Structural change'], objectives: ['Compare income measures with broader measures of development.'] },
  { id: 'econometrics', title: 'Econometrics', level: 400, theme: 'green', description: 'Use statistical models to investigate economic relationships.', topics: ['Simple regression', 'Multiple regression', 'Model assumptions'], objectives: ['Interpret an estimated regression coefficient in context.'] },
  { id: 'international', title: 'International Economics', level: 400, theme: 'gold', description: 'Study trade, exchange rates, and cross-border economic flows.', topics: ['Comparative advantage', 'Trade policy', 'Exchange rates'], objectives: ['Use opportunity cost to identify comparative advantage.'] },
]

export const curriculumByUniversity: Record<string, string[]> = {
  mcpherson: courses.map(course => course.id),
  other: courses.map(course => course.id),
}

export function coursesFor(university: string) {
  const ids = curriculumByUniversity[university]
  return ids ? courses.filter(course => ids.includes(course.id)) : courses
}
