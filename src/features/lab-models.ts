export function printShop(handouts: number) {
  return {
    notes: 8 - 0.4 * handouts,
    notesForgone: 0.4 * handouts,
  }
}

export function midpointElasticity(price: number) {
  const basePrice = 2000
  const baseQuantity = 60
  const quantity = 100 - 2 * (price / 100)
  const priceChange = (price - basePrice) / ((price + basePrice) / 2)
  const quantityChange = (quantity - baseQuantity) / ((quantity + baseQuantity) / 2)
  return {
    quantity, priceChange, quantityChange,
    elasticity: priceChange === 0 ? null : Math.abs(quantityChange / priceChange),
  }
}
