'use client'

import { useState, useEffect } from 'react'
import DonutChart from '@/components/DonutChart'
import { apiFetch } from '@/lib/user'
import { Note } from '@/types'

export default function GraphPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/api/notes')
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setNotes(data) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const counts = {
    idea: notes.filter(n => n.tag === 'idea').length,
    note: notes.filter(n => n.tag === 'note').length,
    memo: notes.filter(n => n.tag === 'memo').length,
  }
  const total = notes.length
  const important = notes.filter(n => n.category === 'important').length

  const topTag = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]
  const tagLabels: Record<string, string> = { idea: '感想', note: '记事', memo: '备忘' }
  const tagEmojis: Record<string, string> = { idea: '📝', note: '📖', memo: '📌' }

  // Insight generation
  let insight = ''
  if (total === 0) {
    insight = '暂无记录，开始记录你的第一条想法吧！'
  } else {
    insight = `共记录 ${total} 条内容`
    if (important > 0) insight += `，其中 ${important} 条标记为重要`
    insight += '。'
    if (topTag && topTag[1] > 0) {
      insight += `你最常记录的是 ${tagEmojis[topTag[0]]} ${tagLabels[topTag[0]]}（${topTag[1]} 条，占 ${Math.round(topTag[1] / total * 100)}%）。`
    }
    if (important > 0) insight += `⚠️ 有 ${important} 条重要信息，请注意妥善保管。`
    const today = new Date().toDateString()
    const todayCount = notes.filter(n => new Date(n.created_at).toDateString() === today).length
    if (todayCount > 0) insight += `今日已记录 ${todayCount} 条，保持记录的好习惯！`
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      {/* 环形图卡片 */}
      <div className="bg-white/65 backdrop-blur border border-gray-200 rounded-2xl p-5">
        <h2 className="font-serif text-base font-semibold text-gray-800 mb-4 flex items-center gap-2">
          📊 标签分布
        </h2>
        <div className="flex justify-center">
          <div className="relative" style={{ width: 200, height: 200 }}>
            <DonutChart data={[counts.idea, counts.note, counts.memo]} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-serif text-3xl font-bold text-gray-800">{total}</span>
              <span className="text-xs text-gray-400">条记录</span>
            </div>
          </div>
        </div>
        {/* 统计 */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          {[
            { label: '📝 感想', count: counts.idea, color: '#b85a2c' },
            { label: '📖 记事', count: counts.note, color: '#2a7f7f' },
            { label: '📌 备忘', count: counts.memo, color: '#c84b31' },
          ].map(({ label, count, color }) => (
            <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
              <span className="font-serif text-xl font-bold" style={{ color }}>{count}</span>
              <div className="text-xs text-gray-400 mt-0.5">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* AI 洞察 */}
      <div className="bg-gray-900 rounded-2xl p-5 relative overflow-hidden">
        <div className="absolute -top-6 -right-6 w-24 h-24 bg-amber-500/10 rounded-full" />
        <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-amber-500/8 rounded-full" />
        <h2 className="font-serif text-sm font-semibold text-amber-300 mb-3 flex items-center gap-2 relative z-10">
          ✦ AI 数据洞察
        </h2>
        <p className="text-sm leading-7 text-gray-300 relative z-10">
          {insight.split(/(.{1,60})(?=。|$)/).filter(Boolean).map((s, i) => (
            <span key={i}>{s}<br/></span>
          ))}
        </p>
      </div>
    </div>
  )
}
