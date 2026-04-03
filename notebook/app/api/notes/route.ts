import { NextRequest, NextResponse } from 'next/server'

// 内存存储（开发用，生产建议用 Supabase/PlanetScale）
// 格式: userId -> Note[]
const store = new Map<string, any[]>()

export async function GET(req: NextRequest) {
  const userId = req.headers.get('x-user-id') || 'anonymous'
  const { searchParams } = new URL(req.url)
  const tag = searchParams.get('tag')
  const time = searchParams.get('time')
  const important = searchParams.get('important')

  let notes = store.get(userId) || []

  if (tag) notes = notes.filter(n => n.tag === tag)
  if (important === 'true') notes = notes.filter(n => n.category === 'important')

  if (time && time !== 'all') {
    const now = new Date()
    notes = notes.filter(n => {
      const d = new Date(n.created_at)
      if (time === 'today') return d.toDateString() === now.toDateString()
      if (time === 'week') return d >= new Date(now.getTime() - 7 * 86400000)
      if (time === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      if (time === 'year') return d.getFullYear() === now.getFullYear()
      return true
    })
  }

  return NextResponse.json(notes)
}

export async function POST(req: NextRequest) {
  const userId = req.headers.get('x-user-id') || 'anonymous'
  const body = await req.json()
  const { rawText, tag } = body

  if (!rawText || !tag) return NextResponse.json({ error: '缺少参数' }, { status: 400 })

  // AI 总结
  let title = rawText.length > 12 ? rawText.slice(0, 11) + '…' : rawText
  let summary = rawText.length > 30 ? rawText.slice(0, 29) + '…' : rawText
  let category: 'important' | 'normal' = 'normal'

  const apiKey = process.env.DASHSCOPE_API_KEY
  if (apiKey && rawText.length > 5) {
    try {
      const prompt = `分析以下记事内容，返回JSON格式（不要有其他文字）：
内容：${rawText}
返回格式：
{"title":"不超过12字的标题，如含密码/电话/门牌等重要信息则加【重要】前缀","summary":"不超过30字的核心要点总结","isImportant":true或false}`

      const res = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: 'qwen-turbo',
          input: { messages: [
            { role: 'system', content: '你是智能记事本助手，只返回JSON格式数据，不要有任何其他文字。' },
            { role: 'user', content: prompt }
          ]},
          parameters: { temperature: 0.7, max_tokens: 300 }
        })
      })

      if (res.ok) {
        const data = await res.json()
        const content = data.output?.choices?.[0]?.message?.content || data.output?.text || ''
        const match = content.match(/\{[\s\S]*\}/)
        if (match) {
          const p = JSON.parse(match[0])
          title = p.title || title
          summary = p.summary || summary
          category = p.isImportant ? 'important' : 'normal'
        }
      }
    } catch (e) {
      console.error('AI error:', e)
    }
  }

  const note = {
    id: crypto.randomUUID(),
    user_id: userId,
    raw_text: rawText,
    title,
    summary,
    category,
    tag,
    completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  const notes = store.get(userId) || []
  notes.unshift(note)
  store.set(userId, notes)

  const res = NextResponse.json(note)
  res.headers.set('x-user-id', userId)
  return res
}
