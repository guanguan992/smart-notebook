'use client'

import { Tag } from '@/types'

type TimeFilter = 'today' | 'week' | 'month' | 'year' | 'all'
type TagFilter = Tag | 'all' | 'important'

interface FilterBarProps {
  timeFilter: TimeFilter
  tagFilter: TagFilter
  onTimeChange: (t: TimeFilter) => void
  onTagChange: (t: TagFilter) => void
}

export default function FilterBar({ timeFilter, tagFilter, onTimeChange, onTagChange }: FilterBarProps) {
  const timeOptions: { value: TimeFilter; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'today', label: '今天' },
    { value: 'week', label: '本周' },
    { value: 'month', label: '本月' },
    { value: 'year', label: '今年' },
  ]
  const tagOptions: { value: TagFilter; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'idea', label: '📝 感想' },
    { value: 'note', label: '📖 记事' },
    { value: 'memo', label: '📌 备忘' },
    { value: 'important', label: '🔴 重要' },
  ]
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {timeOptions.map(o => (
          <button key={o.value} onClick={() => onTimeChange(o.value)}
            className={`shrink-0 py-1.5 px-3 rounded-full text-xs font-medium transition-all ${
              timeFilter === o.value ? 'bg-gray-900 text-white' : 'bg-white/60 text-gray-500 hover:bg-white'
            }`}>
            {o.label}
          </button>
        ))}
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tagOptions.map(o => (
          <button key={o.value} onClick={() => onTagChange(o.value)}
            className={`shrink-0 py-1.5 px-3 rounded-full text-xs font-medium transition-all ${
              tagFilter === o.value ? 'bg-gray-900 text-white' : 'bg-white/60 text-gray-500 hover:bg-white'
            }`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
