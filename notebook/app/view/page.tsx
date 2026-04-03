'use client'

import { useState, useEffect } from 'react'
import FilterBar from '@/components/FilterBar'
import NoteCard from '@/components/NoteCard'
import NoteModal from '@/components/NoteModal'
import { apiFetch } from '@/lib/user'
import { Note, Tag } from '@/types'

type TimeFilter = 'today' | 'week' | 'month' | 'year' | 'all'
type TagFilter = Tag | 'all' | 'important'

export default function ViewPage() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all')
  const [tagFilter, setTagFilter] = useState<TagFilter>('all')

  const fetchNotes = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (tagFilter !== 'all') {
        if (tagFilter === 'important') params.set('important', 'true')
        else params.set('tag', tagFilter)
      }
      if (timeFilter !== 'all') params.set('time', timeFilter)

      const res = await apiFetch('/api/notes?' + params.toString())
      const data = await res.json()
      if (res.ok) setNotes(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchNotes() }, [timeFilter, tagFilter])

  const handleDelete = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id))
    setSelectedNote(null)
  }

  const handleUpdate = (updated: Note) => {
    setNotes(prev => prev.map(n => n.id === updated.id ? updated : n))
    setSelectedNote(updated)
  }

  return (
    <div className="flex flex-col gap-3">
      <FilterBar
        timeFilter={timeFilter} onTimeChange={setTimeFilter}
        tagFilter={tagFilter} onTagChange={setTagFilter}
      />

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
        </div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center py-16 text-gray-400">
          <div className="text-5xl mb-3 opacity-50">📭</div>
          <p className="text-sm text-center">暂无记录<br/><span className="text-xs">去记录页添加你的第一条笔记吧</span></p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {notes.map(note => (
            <NoteCard key={note.id} note={note} onClick={() => setSelectedNote(note)} />
          ))}
        </div>
      )}

      {selectedNote && (
        <NoteModal
          note={selectedNote}
          onClose={() => setSelectedNote(null)}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  )
}
