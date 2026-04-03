'use client'
import { useRef, useEffect } from 'react'

interface DonutChartProps {
  data: number[]
  size?: number
}

const COLORS = ['#b85a2c', '#2a7f7f', '#c84b31']

export default function DonutChart({ data, size = 200 }: DonutChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, size, size)
    const total = data.reduce((a, b) => a + b, 0)
    if (total === 0) {
      ctx.beginPath(); ctx.arc(size/2, size/2, size/2-20, 0, Math.PI*2)
      ctx.strokeStyle = 'rgba(26,26,46,0.08)'; ctx.lineWidth = 30; ctx.stroke(); return
    }
    const cx = size/2, cy = size/2, r = size/2-20, lw = 30
    let sa = -Math.PI/2
    data.forEach((val, i) => {
      if (!val) return
      const ea = sa + (val/total)*Math.PI*2
      ctx.beginPath(); ctx.arc(cx, cy, r, sa, ea)
      ctx.strokeStyle = COLORS[i] || '#ccc'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke()
      sa = ea
    })
  }, [data, size])

  return <canvas ref={canvasRef} width={size} height={size} className="mx-auto" />
}

export default function DonutChart({ data, size = 200 }: DonutChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 清除画布
    ctx.clearRect(0, 0, size, size)

    // 计算总数
    const total = Object.values(data).reduce((sum, val) => sum + val, 0)
    if (total === 0) {
      // 绘制空状态
      ctx.beginPath()
      ctx.arc(size / 2, size / 2, size / 2 - 20, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(26, 26, 46, 0.1)'
      ctx.lineWidth = 30
      ctx.stroke()
      return
    }

    // 绘制环形图
    const centerX = size / 2
    const centerY = size / 2
    const radius = size / 2 - 20
    const lineWidth = 30

    let startAngle = -Math.PI / 2 // 从顶部开始

    TAG_CONFIGS.forEach((config) => {
      const value = data[config.value] || 0
      if (value === 0) return

      const sliceAngle = (value / total) * Math.PI * 2

      // 绘制扇形
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle)
      ctx.strokeStyle = config.color
      ctx.lineWidth = lineWidth
      ctx.lineCap = 'round'
      ctx.stroke()

      startAngle += sliceAngle
    })

    // 绘制中心总数
    ctx.fillStyle = '#1a1a2e'
    ctx.font = 'bold 24px "Noto Serif SC"'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(total.toString(), centerX, centerY - 8)

    ctx.fillStyle = 'rgba(26, 26, 46, 0.5)'
    ctx.font = '12px "Noto Sans SC"'
    ctx.fillText('条笔记', centerX, centerY + 14)
  }, [data, size])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="mx-auto"
    />
  )
}
