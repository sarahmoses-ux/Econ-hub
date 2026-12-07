import { equilibriumLesson, questions, scarcityLesson } from '../features/equilibrium'

type Question = typeof questions[number]
type Quiz = { id: string; title: string; course: string; review: string; questions: Question[] }

export function quizPath(id: string) {
  return `/prep?topic=${encodeURIComponent(id)}`
}

export const quizzes: Quiz[] = [
  {
    id: 'scarcity', title: 'Scarcity and opportunity cost', course: 'introduction', review: scarcityLesson,
    questions: [
      { topic: 'Scarcity', prompt: 'Why do students have to choose how to spend their study time?', options: ['All subjects take the same time', 'Time is limited and has competing uses', 'Studying has no benefit', 'Only paid activities use time'], answer: 1, explanation: 'A limited amount of time can serve many purposes, so spending it on one activity means giving up another.' },
      { topic: 'Opportunity cost', prompt: 'Ada attends a tutorial. Her next best option was a paid shift worth ₦2,000. What does she give up?', options: ['The tutorial', 'Every activity she might have chosen', 'The value of the paid shift', 'Nothing if the tutorial is free'], answer: 2, explanation: 'Opportunity cost is the value of the next best alternative sacrificed, which is the paid shift here.' },
      { topic: 'Trade-offs', prompt: 'A printer can produce 10 handouts and 4 bound notes, or 15 handouts and 2 bound notes. What is the opportunity cost of moving to 15 handouts?', options: ['Two bound notes', 'Five bound notes', 'Four handouts', 'Zero'], answer: 0, explanation: 'The print shop gains five handouts and gives up two bound notes.' },
      { topic: 'Scarce resources', prompt: 'Which example best illustrates scarcity?', options: ['A shop writes a receipt', 'Two prices are equal', 'A market opens early', 'A council has one budget and several competing projects'], answer: 3, explanation: 'The council cannot fund every alternative with its limited budget.' },
      { topic: 'Ranking alternatives', prompt: 'A student chooses a textbook over a data bundle and a notebook, in that order of preference. What is the opportunity cost?', options: ['Both alternatives together', 'The value of the data bundle', 'The value of the notebook', 'The value of the textbook'], answer: 1, explanation: 'The data bundle was the highest-ranked alternative the student gave up.' },
    ],
  },
  {
    id: 'demand-supply', title: 'Demand and supply', course: 'introduction', review: equilibriumLesson,
    questions: [
      { topic: 'Quantity demanded', prompt: 'If the price of maize rises and other conditions stay fixed, what happens along its demand curve?', options: ['Quantity demanded typically falls', 'The curve shifts right', 'Demand becomes supply', 'Quantity demanded always rises'], answer: 0, explanation: 'A change in the good’s own price causes a movement along its demand curve.' },
      { topic: 'Demand shifts', prompt: 'Food processors want more maize at every price. What changes?', options: ['Supply shifts left', 'Quantity supplied becomes zero', 'Demand shifts right', 'Demand stays fixed'], answer: 2, explanation: 'Wanting more at every price shifts the demand curve to the right.' },
      { topic: 'Supply shifts', prompt: 'A better harvest allows farmers to sell more maize at each price. What changes?', options: ['Demand shifts left', 'Supply shifts right', 'Supply shifts left', 'Only price changes'], answer: 1, explanation: 'The improved harvest increases the quantity supplied at each possible price.' },
      { topic: 'Reading supply', prompt: 'For Qs = 20 + 2P, how many bags are offered when P = 15?', options: ['30', '35', '40', '50'], answer: 3, explanation: 'Substitute P = 15 into the supply equation. 20 + 2 × 15 = 50 bags.' },
      { topic: 'Supply costs', prompt: 'If transport costs rise for maize sellers, what is the likely effect on supply, holding other factors fixed?', options: ['Supply shifts left', 'Supply shifts right', 'Demand shifts right', 'Demand must double'], answer: 0, explanation: 'Higher selling costs can make fewer units profitable to supply at each price.' },
    ],
  },
  { id: 'equilibrium', title: 'Market equilibrium', course: 'introduction', review: equilibriumLesson, questions },
  {
    id: 'agriculture', title: 'Primary sector and agriculture', course: 'eco-205', review: '/library?level=200&course=eco-205',
    questions: [
      { topic: 'Primary production', prompt: 'Which activity belongs to the primary sector?', options: ['Milling maize', 'Growing maize', 'Retailing maize flour', 'Advertising packaged food'], answer: 1, explanation: 'Growing maize produces an agricultural raw material. Milling transforms it.' },
      { topic: 'Sector links', prompt: 'A Nigerian textile mill buys cotton from local farmers. What does this show?', options: ['Agriculture cannot supply industry', 'The mill is a primary producer', 'Farming provides inputs for manufacturing', 'Cotton production is a retail activity'], answer: 2, explanation: 'Cotton is a primary-sector input used by the secondary sector to produce textiles.' },
      { topic: 'Agricultural branches', prompt: 'Which pair consists of agricultural production activities?', options: ['Livestock rearing and fishing', 'Banking and retail', 'Road construction and milling', 'Insurance and machine assembly'], answer: 0, explanation: 'Livestock rearing and fishing both yield primary products.' },
      { topic: 'Productivity', prompt: 'A farm raises output using the same land and labour. What has improved?', options: ['Interest rates', 'The exchange rate', 'Tariff protection', 'Productivity'], answer: 3, explanation: 'Productivity rises when output increases relative to inputs used.' },
      { topic: 'Trade', prompt: 'How can agricultural exports contribute to the economy?', options: ['By eliminating transport costs', 'By earning foreign exchange', 'By ending all imports', 'By making output independent of weather'], answer: 1, explanation: 'Sales to foreign buyers can bring in foreign currency.' },
    ],
  },
  {
    id: 'manufacturing', title: 'Secondary sector and manufacturing', course: 'eco-205', review: '/library?level=200&course=eco-205',
    questions: [
      { topic: 'Manufacturing', prompt: 'Which is an example of secondary-sector activity?', options: ['Harvesting cassava', 'Offering bank loans', 'Processing cassava into flour', 'Selling flour at a stall'], answer: 2, explanation: 'Processing transforms a primary-sector input into a manufactured product.' },
      { topic: 'Value added', prompt: 'A factory sells ₦900,000 of goods and uses ₦500,000 of intermediate inputs. What is its value added?', options: ['₦400,000', '₦500,000', '₦900,000', '₦1,400,000'], answer: 0, explanation: 'Value added equals output value minus the cost of intermediate inputs.' },
      { topic: 'Industrial associations', prompt: 'Which is a typical role of a manufacturing association?', options: ['Set the national policy rate', 'Issue currency', 'Grant all factory permits', 'Represent members’ interests in policy discussions'], answer: 3, explanation: 'An association can communicate industry concerns and policy proposals on behalf of members.' },
      { topic: 'Enterprise scale', prompt: 'What information helps distinguish a workshop from a large manufacturer?', options: ['The colour of its logo', 'Its employment and operating scale', 'The day it opens', 'The surname of its owner'], answer: 1, explanation: 'Employment and operating scale are relevant indicators of enterprise size.' },
      { topic: 'Sector links', prompt: 'Which sequence links primary production, manufacturing, and retail?', options: ['Farming → shopping → harvesting', 'Retail → banking → mining', 'Cocoa growing → chocolate production → shop sales', 'Textile production → steelmaking → assembly'], answer: 2, explanation: 'Cocoa is grown first, processed into chocolate, and sold through retail services.' },
    ],
  },
  {
    id: 'human-capital', title: 'Human capital and returns to education', course: 'eco-213', review: '/library?level=200&course=eco-213',
    questions: [
      { topic: 'Human capital', prompt: 'Which is an example of investment in human capital?', options: ['Buying a delivery van', 'Training staff to use new equipment', 'Leasing a warehouse', 'Purchasing raw materials'], answer: 1, explanation: 'Training builds knowledge and skills that workers can use to produce more effectively.' },
      { topic: 'Private costs', prompt: 'What is a private cost a student may incur while pursuing education?', options: ['All future tax revenue', 'A nationwide productivity gain', 'A classmate’s tuition bill', 'Earnings the student gives up while studying'], answer: 3, explanation: 'Foregone earnings are an opportunity cost borne by the student.' },
      { topic: 'Social returns', prompt: 'Which can be a social benefit of education that extends beyond the graduate?', options: ['Knowledge shared with co-workers', 'The graduate’s own pay rise alone', 'The student’s tuition payment', 'The cost of textbooks'], answer: 0, explanation: 'Sharing knowledge can raise productivity for other people as well as the graduate.' },
      { topic: 'Discounting', prompt: 'Why discount future benefits in an education investment appraisal?', options: ['All future benefits are zero', 'Only tuition counts', 'It lets benefits at different dates be compared in present-value terms', 'It eliminates uncertainty'], answer: 2, explanation: 'Discounting converts costs and benefits at different dates into comparable present values.' },
      { topic: 'Net present value', prompt: 'The present value of training benefits is ₦120,000 and costs are ₦100,000. What is the net present value?', options: ['−₦20,000', '₦20,000', '₦100,000', '₦220,000'], answer: 1, explanation: 'Subtract discounted costs from discounted benefits. ₦120,000 − ₦100,000 = ₦20,000.' },
    ],
  },
]
