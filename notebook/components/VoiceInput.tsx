'use client'

import { useState, useRef } from 'react'

interface VoiceInputProps {
  onText: (text: string) => void
  disabled?: boolean
}

export default function VoiceInput({ onText, disabled }: VoiceInputProps) {
  const [recording, setRecording] = useState(false)
  const recognitionRef = useRef<any>(null)

  const toggle = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) { alert('当前浏览器不支持语音输入'); return }

    if (recording) {
      recognitionRef.current?.stop()
      setRecording(false)
      return
    }

    const rec = new SR()
    rec.lang = 'zh-CN'
    rec.continuous = true
    rec.interimResults = true

    const orig = ''
    let final = ''

    rec.onresult = (e: any) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript
        else interim += e.results[i][0].transcript
      }
      onText(orig + final + interim)
    }

    rec.onerror = () => { setRecording(false) }
    rec.onend = () => { setRecording(false) }

    rec.start()
    recognitionRef.current = rec
    setRecording(true)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-all border-2 ${
        recording
          ? 'bg-red-500 border-red-500 text-white shadow-lg animate-pulse'
          : 'bg-white border-gray-200 text-gray-600 hover:border-amber-400 hover:text-amber-600'
      } disabled:opacity-50`}
      title={recording ? '点击停止' : '语音输入'}
    >
      {recording ? '⏹' : '🎤'}
    </button>
  )
}
