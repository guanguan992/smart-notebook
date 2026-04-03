'use client'

import { Tag, TAG_CONFIGS, getTagConfig } from '@/types'

interface TagSelectorProps {
  value: Tag
  onChange: (tag: Tag) => void
  disabled?: boolean
}

export default function TagSelector({ value, onChange, disabled }: TagSelectorProps) {
  const emojis: Record<string, string> = { idea: '📝', note: '📖', memo: '📌' }
  const labels: Record<string, string> = { idea: '感想', note: '记事', memo: '备忘' }
  return (
    <div className="flex gap-2">
      {Object.entries(emojis).map(([k, emoji]) => {
        const isActive = value === k
        return (
          <button key={k} type="button" onClick={() => onChange(k as Tag)}
            disabled={disabled}
            className={`flex-1 py-3 rounded-xl font-medium transition-all flex flex-col items-center gap-1 ${
              isActive ? 'text-white shadow' : 'bg-white/80 text-gray-600 hover:bg-white'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            style={isActive ? { backgroundColor: '#b85a2c' } : {}}
            data-tag={k}>
            <span className="text-lg leading-none">{emoji}</span>
            <span className="text-xs font-normal">{labels[k]}</span>
          </button>
        )
      })}
    </div>
  )
}
