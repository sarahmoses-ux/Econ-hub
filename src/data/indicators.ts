export type Indicator = {
  id: string
  label: string
  unit: string
  periods: string[]
  values: number[]
  definition: string
  interpretation: string
  intendedSource: 'NBS' | 'CBN'
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
const quarters = ['Q1', 'Q2', 'Q3', 'Q4']

// Fictional observations for teaching. Source labels identify planned integrations.
export const indicators: Indicator[] = [
  { id: 'inflation', label: 'Inflation', unit: '% year on year', periods: months, values: [18.4, 19.1, 19.8, 18.9, 18.2, 17.6], intendedSource: 'NBS', definition: 'Year-on-year inflation measures the percentage change in the consumer price index from the same month a year earlier.', interpretation: 'The sample rate falls from March to June. Because it stays positive, each month’s price level is still above its level a year earlier.' },
  { id: 'exchange', label: 'Exchange rate', unit: '₦ per US$1', periods: months, values: [1200, 1260, 1240, 1310, 1290, 1330], intendedSource: 'CBN', definition: 'This quote gives the number of naira needed to buy one US dollar.', interpretation: 'When this quote increases, the naira buys fewer dollars. Importers paying in dollars need more naira for the same dollar invoice, all else equal.' },
  { id: 'gdp', label: 'Real GDP growth', unit: '% year on year', periods: quarters, values: [2.7, 3.1, 2.9, 3.5], intendedSource: 'NBS', definition: 'Real GDP measures the value of final output, with price changes removed. Each growth rate compares a quarter with the same quarter one year earlier.', interpretation: 'All four example quarters show growth. The stronger fourth-quarter reading shows faster year-on-year growth in that quarter.' },
  { id: 'interest', label: 'Monetary policy rate', unit: '%', periods: months, values: [16, 16, 17, 17, 18, 18], intendedSource: 'CBN', definition: 'The monetary policy rate is a central bank policy rate that influences financing conditions in the economy.', interpretation: 'In the sample, the policy rate rises by two percentage points. Banks may respond by raising lending rates, which can reduce some borrowing and spending.' },
  { id: 'unemployment', label: 'Unemployment', unit: '% of labour force', periods: quarters, values: [5.4, 5.1, 5.6, 5.2], intendedSource: 'NBS', definition: 'The unemployment rate is the share of the labour force that is out of work, available to work, and seeking work under the survey definition.', interpretation: 'A falling rate can reflect people finding jobs or people leaving the labour force. Check participation and employment data before drawing a conclusion.' },
  { id: 'cpi', label: 'Consumer price index', unit: 'index points', periods: months, values: [119, 120.4, 122, 123.1, 124, 125.5], intendedSource: 'NBS', definition: 'The CPI tracks the price level of a representative basket relative to its base period.', interpretation: 'The sample index rises from 119 to 125.5. That is 6.5 index points, or about 5.5% relative to January. The chart represents an index level, while inflation describes a rate of change.' },
]
