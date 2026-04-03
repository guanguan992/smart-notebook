'use client'

import { useState } from 'react'
import { Note, Tag, getTagConfig, TAG_CONFIGS } from '@/types'
import { apiFetch } from '@/lib/user'

interface NoteModalProps {
  note: Note
  onClose: () => void
  onDelete: (id: string) => void
  onUpdate: (updated: Note) => void
}

export default function NoteModal({ note, onClose, onDelete, onUpdate }: NoteModalProps) {
  const [selectedTag, setSelectedTag] = useState<Tag>(note.tag)
  const [loading, setLoading] = useState(false)

  const tagConfig = getTagConfig(note.tag)
  const formattedDate = new Date(note.created_at).toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  })

  const handleTagChange = async (tag: Tag) => {
    setSelectedTag(tag)
    setLoading(true)
    try {
      const res = await apiFetch(`/api/notes/${note.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tag }),
      })
      if (res.ok) {
        const updated = await res.json()
        onUpdate({ ...note, tag, updated_at: updated.updated_at })
      }
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleToggleComplete = async () => {
    setLoading(true)
    try {
      const res = await apiFetch(`/api/notes/${note.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !note.completed }),
      })
      if (res.ok) {
        const updated = await res.json()
        onUpdate({ ...note, completed: !note.completed, updated_at: updated.updated_at })
      }
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!confirm('确定删除这条记录？')) return
    try {
      await apiFetch(`/api/notes/${note.id}`, { method: 'DELETE' })
      onDelete(note.id)
      onClose()
    } catch (e) { console.error(e) }
  }

  const tagLabels: Record<string, string> = { idea: '感想', note: '记事', memo: '备忘' }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end justify-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="bg-amber-50 w-full max-w-sm rounded-t-3xl p-6 pb-8 animate-slide-up">
        {/* Handle */}
        <div className="w-9 h-1 bg-gray-300 rounded-full mx-auto mb-5" />

        {/* Tag + Important */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs px-2 py-1 rounded-full text-white" style={{backgroundColor: tagConfig.color}}>{tagConfig.label}</span>
          {note.category === 'important' && <span className="text-xs px-2 py-1 rounded-full bg-red-500 text-white">重要</span>}
        </div>

        {/* Title */}
        <h2 className="font-serif font-bold text-xl text-gray-800 mb-3 leading-snug">{note.title}</h2>

        {/* Summary */}
        <div className="border-l-2 border-amber-400 pl-3 mb-4">
          <p className="text-xs text-gray-400 mb-0.5 uppercase tracking-widest font-mono">AI 总结</p>
          <p className="text-sm text-gray-700 leading-relaxed">{note.summary}</p>
        </div>

        {/* Raw text */}
        <div className="bg-white/70 rounded-xl p-3 mb-4">
          <p className="text-xs text-gray-400 mb-1 uppercase tracking-widest font-mono">原始记录</p>
          <p className="text-sm text-gray-600 leading-relaxed">{(note as any).rawText || (note as any).raw_text || ''}</p>
        </div>

        {/* Date */}
        <p className="text-xs font-mono text-gray-400 mb-4">{formattedDate}</p>

        {/* Tag edit */}
        <div className="mb-4">
          <p className="text-xs text-gray-400 mb-2 uppercase tracking-widest font-mono">修改标签</p>
          <div className="flex gap-2">
            {TAG_CONFIGS.map((c) => (
              <button key={c.value} onClick={() => handleTagChange(c.value)}
                disabled={loading}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedTag === c.value ? 'text-white shadow' : 'bg-white text-gray-600 hover:bg-gray-100'
                } disabled:opacity-50`}
                style={selectedTag === c.value ? {backgroundColor: c.color} : {}}>
                {tagLabels[c.value]}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button onClick={handleToggleComplete} disabled={loading}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${note.completed ? 'bg-teal-600 text-white' : 'bg-gray-900 text-white'} disabled:opacity-50`}>
            {note.completed ? '✓ 已完结' : '✓ 完结'}
          </button>
          <button onClick={handleDelete}
            className="py-3 px-5 rounded-xl font-medium bg-red-50 text-red-500 border border-red-200 transition-all hover:bg-red-100">
            删除
          </button>
        </div>
      </div>
    </div>
  )
}
