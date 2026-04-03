import { NextRequest, NextResponse } from 'next/server'
import { summarizeText } from '@/lib/ai'

// POST /api/ai - AI 总结接口
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, apiKey } = body

    if (!text || !apiKey) {
      return NextResponse.json(
        { error: 'Text and API key are required' },
        { status: 400 }
      )
    }

    const result = await summarizeText(text, apiKey)

    return NextResponse.json(result)
  } catch (error) {
    console.error('POST /api/ai error:', error)
    return NextResponse.json(
      { error: 'Failed to summarize text' },
      { status: 500 }
    )
  }
}
