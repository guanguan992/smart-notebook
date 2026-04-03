'use client'

import { Note, getTagConfig } from '@/types'

interface NoteCardProps {
  note: Note
  onClick: () => void
}

export default function NoteCard({ note, onClick }: NoteCardProps) {
  const tagConfig = getTagConfig(note.tag)
  const formattedDate = new Date(note.created_at).toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div onClick={onClick} className="note-card bg-white/90 rounded-xl p-4 cursor-pointer border" style={{borderColor:'rgba(26,26,46,0.06)'}}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-serif font-bold text-gray-800 text-base leading-tight line-clamp-2">{note.title}</h3>
        <span className="shrink-0 text-xs px-2 py-1 rounded-full text-white" style={{backgroundColor:tagConfig.color}}>{tagConfig.label}</span>
      </div>
      <p className="text-sm mb-3 line-clamp-2" style={{color:'rgba(26,26,46,0.65)'}}>{note.summary}</p>
      <div className="flex items-center justify-between text-xs" style={{color:'rgba(26,26,46,0.45)'}}>
        <span className="font-mono">{formattedDate}</span>
        <div className="flex items-center gap-2">
          {note.category === 'important' && <span className="text-red-500 font-medium">重要</span>}
          {note.completed && <span className="text-teal-600">✓ 已完结</span>}
        </div>
      </div>
    </div>
  )
}
