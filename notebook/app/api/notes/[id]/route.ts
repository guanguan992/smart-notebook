import { NextRequest, NextResponse } from 'next/server'

// 共享内存存储（仅开发模式，生产建议用数据库）
const store = new Map<string, any[]>()

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = req.headers.get('x-user-id') || 'anonymous'
  const body = await req.json()
  const notes = store.get(userId) || []
  const idx = notes.findIndex((n: any) => n.id === params.id)
  if (idx === -1) return NextResponse.json({ error: '未找到' }, { status: 404 })

  if (body.tag !== undefined) notes[idx].tag = body.tag
  if (body.completed !== undefined) notes[idx].completed = body.completed
  notes[idx].updated_at = new Date().toISOString()
  store.set(userId, notes)
  return NextResponse.json(notes[idx])
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = req.headers.get('x-user-id') || 'anonymous'
  const notes = store.get(userId) || []
  const filtered = notes.filter((n: any) => n.id !== params.id)
  if (filtered.length === notes.length) return NextResponse.json({ error: '未找到' }, { status: 404 })
  store.set(userId, filtered)
  return NextResponse.json({ success: true })
}
