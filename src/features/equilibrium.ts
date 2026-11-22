export const equilibriumLesson = '/learn/introduction/equilibrium'
export const scarcityLesson = '/learn/introduction/scarcity'
export const lessonPaths = [scarcityLesson, equilibriumLesson] as const
export type LessonPath = typeof lessonPaths[number]
export const shiftLimit = 20

// Prices are measured in hundreds of naira and quantities in bags per market day.
export function marketEquilibrium(demandShift: number, supplyShift: number) {
  const demand = 100 + demandShift
  const supply = 20 + supplyShift
  const price = (demand - supply) / 4
  return { demand, supply, price, quantity: demand - 2 * price }
}

export const questions = [
  {
    topic: 'Market equilibrium',
    prompt: 'At which point is a market in equilibrium?',
    options: ['Every seller earns the same profit', 'Quantity demanded equals quantity supplied', 'Buyers collectively spend the most', 'Quantity supplied is zero'],
    answer: 1,
    explanation: 'At the equilibrium price, buyers want to purchase exactly the quantity sellers want to offer.',
  },
  {
    topic: 'Supply shifts',
    prompt: 'A better maize harvest increases supply, while demand stays the same. What happens to equilibrium?',
    options: ['Price and quantity both rise', 'Price rises and quantity falls', 'Price and quantity both fall', 'Price falls and quantity rises'],
    answer: 3,
    explanation: 'Sellers offer more at each price. The new intersection is lower on the demand curve, with a lower price and a larger quantity.',
  },
  {
    topic: 'Demand shifts',
    prompt: 'Local food processors want more maize at every price. Supply is unchanged. What happens?',
    options: ['Equilibrium price and quantity both rise', 'Equilibrium price falls and quantity rises', 'Only the equilibrium quantity changes', 'The supply curve shifts to the right'],
    answer: 0,
    explanation: 'Stronger demand shifts the demand curve right. The new intersection is higher on the existing supply curve, so both price and quantity rise.',
  },
  {
    topic: 'Shortages',
    prompt: 'At the current price, buyers want 70 bags and sellers offer 50. What does the market have?',
    options: ['A surplus of 20 bags', 'An equilibrium of 60 bags', 'A shortage of 20 bags', 'A shortage of 50 bags'],
    answer: 2,
    explanation: 'A shortage occurs when quantity demanded exceeds quantity supplied. The gap is 70 − 50 = 20 bags.',
  },
  {
    topic: 'Solving for equilibrium',
    prompt: 'If Qd = 100 − 2P and Qs = 20 + 2P, with P in hundreds of naira, what is the equilibrium price?',
    options: ['₦1,000', '₦2,000', '₦4,000', '₦6,000'],
    answer: 1,
    explanation: 'Set the quantities equal. Rearranging 100 − 2P = 20 + 2P gives 80 = 4P and P = 20, or ₦2,000.',
  },
]
