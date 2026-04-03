'use client'

import { useState, useEffect } from 'react'

export default function ApiKeySetup() {
  const [apiKey, setApiKey] = useState('')
  const [saved, setSaved] = useState(false)
  const [showInput, setShowInput] = useState(false)

  useEffect(() => {
    const savedKey = localStorage.getItem('notebook_api_key')
    if (savedKey) { setApiKey(savedKey); setSaved(true) }
    else setShowInput(true)
  }, [])

  const handleSave = () => {
    if (!apiKey.trim()) return
    localStorage.setItem('notebook_api_key', apiKey.trim())
    setSaved(true)
    setShowInput(false)
  }

  if (saved && !showInput) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-2">
        <p className="text-xs text-amber-600">⚡ AI 功能已就绪</p>
      </div>
    )
  }

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-2">
      <p className="text-xs text-amber-600 mb-2 font-medium">⚡ 配置 API Key 以启用 AI 功能</p>
      <div className="flex gap-2">
        <input
          type="password"
          value={apiKey}
          onChange={e => setApiKey(e.target.value)}
          placeholder="sk-xxxxxxxxxxxxxxxx"
          className="flex-1 px-3 py-2 rounded-lg border border-amber-200 bg-white text-sm font-mono outline-none focus:border-amber-400"
        />
        <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-amber-400 text-white text-sm font-medium hover:bg-amber-500 transition-colors">
          保存
        </button>
      </div>
      <p className="text-xs text-gray-400 mt-2">
        获取地址：<a href="https://dashscope.aliyun.com" target="_blank" rel="noopener" className="underline">dashscope.aliyun.com</a> · 注册送100万tokens
      </p>
    </div>
  )
}
