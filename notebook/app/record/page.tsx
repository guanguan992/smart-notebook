'use client'

import { useState } from 'react'
import TagSelector from '@/components/TagSelector'
import VoiceInput from '@/components/VoiceInput'
import ApiKeySetup from '@/components/ApiKeySetup'
import { apiFetch } from '@/lib/user'
import { Tag } from '@/types'
import { useRouter } from 'next/navigation'

export default function RecordPage() {
  const [text, setText] = useState('')
  const [tag, setTag] = useState<Tag>('idea')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')
  const router = useRouter()

  const toast_ = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  const handleSubmit = async () => {
    if (!text.trim()) { toast_('请先输入内容'); return }
    setLoading(true)
    try {
      const res = await apiFetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: text.trim(), tag }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '保存失败')
      toast_('已保存：' + data.title)
      setText('')
      setTimeout(() => router.push('/view'), 1000)
    } catch (e: any) {
      toast_('保存失败：' + e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ApiKeySetup />

      <div>
        <p className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-2 ml-1">选择标签</p>
        <TagSelector value={tag} onChange={setTag} />
      </div>

      <div>
        <p className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-2 ml-1">输入内容</p>
        <div className="relative">
          <textarea
            className="w-full min-h-[160px] p-4 pr-20 rounded-2xl border border-gray-200 bg-white/60 text-gray-800 text-base leading-7 resize-none focus:outline-none focus:border-amber-600 transition-colors"
            placeholder="随手记录任何内容，AI 会自动整理…"
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <span className="absolute bottom-3 left-4 text-xs font-mono text-gray-300">{text.length}</span>
          <div className="absolute bottom-2 right-2 flex items-center gap-2">
            <VoiceInput onText={t => setText(prev => prev + t)} />
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full py-4 rounded-2xl bg-gray-900 text-white font-medium text-base flex items-center justify-center gap-2 relative overflow-hidden hover:bg-gray-800 active:scale-[0.99] transition-all disabled:opacity-60"
      >
        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/10 to-transparent" />
        <span className="relative z-10">{loading ? '✨ AI 智能记录中…' : '✨ AI 智能记录'}</span>
      </button>

      {loading && (
        <div className="flex items-center gap-3 px-4 py-3 bg-gray-100 rounded-xl text-sm text-gray-500">
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{animationDelay:'0ms'}}/>
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{animationDelay:'150ms'}}/>
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{animationDelay:'300ms'}}/>
          </div>
          <span>AI 正在分析内容…</span>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 px-5 py-2.5 bg-gray-900 text-white text-sm rounded-full shadow-lg z-50">
          {toast}
        </div>
      )}
    </div>
  )
}
