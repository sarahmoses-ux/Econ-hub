import { useEffect, useRef } from 'react'
import { marketEquilibrium } from '../features/equilibrium'

export function MarketChart({ market }: { market: ReturnType<typeof marketEquilibrium> }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const context = canvas.getContext('2d')
    if (!context) return

    function draw() {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const scale = window.devicePixelRatio || 1
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      const ctx = context!
      ctx.scale(scale, scale)
      const x = (quantity: number) => 52 + quantity / 140 * (width - 70)
      const y = (price: number) => height - 46 - price / 60 * (height - 75)

      function line(x1: number, y1: number, x2: number, y2: number, color: string, thickness = 1) {
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.strokeStyle = color
        ctx.lineWidth = thickness
        ctx.stroke()
      }

      ctx.font = '12px Inter, sans-serif'
      ctx.fillStyle = '#53665e'
      ctx.textAlign = 'right'
      for (let price = 0; price <= 60; price += 15) {
        line(x(0), y(price), x(140), y(price), '#dce7df')
        ctx.fillText(String(price * 100), x(0) - 8, y(price) + 4)
      }
      ctx.textAlign = 'center'
      for (let quantity = 0; quantity <= 140; quantity += 35) {
        ctx.fillText(String(quantity), x(quantity), y(0) + 18)
      }
      ctx.fillText('Quantity (bags per day)', (x(0) + x(140)) / 2, height - 5)
      ctx.textAlign = 'left'
      ctx.fillText('Price (₦ per bag)', 4, 15)
      line(x(0), y(60), x(0), y(0), '#72867c')
      line(x(0), y(0), x(140), y(0), '#72867c')

      line(x(market.demand), y(0), x(0), y(market.demand / 2), '#166534', 3)
      const maxSupply = Math.min(140, market.supply + 120)
      line(x(market.supply), y(0), x(maxSupply), y((maxSupply - market.supply) / 2), '#265d89', 3)

      ctx.setLineDash([5, 4])
      line(x(0), y(market.price), x(market.quantity), y(market.price), '#52665c')
      line(x(market.quantity), y(market.price), x(market.quantity), y(0), '#52665c')
      ctx.setLineDash([])
      ctx.beginPath()
      ctx.arc(x(market.quantity), y(market.price), 5, 0, Math.PI * 2)
      ctx.fillStyle = '#123c30'
      ctx.fill()
    }

    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    draw()
    return () => observer.disconnect()
  }, [market])

  return <canvas ref={ref} className="market-chart" role="img" aria-label={
    `Demand slopes down and supply slopes up. They intersect at ${market.quantity} bags and ${market.price * 100} naira per bag.`
  } />
}
