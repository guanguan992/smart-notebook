import type { Metadata } from 'next'
import { Noto_Serif_SC, Noto_Sans_SC, JetBrains_Mono } from 'next/font/google'
import NavBar from '@/components/NavBar'
import './globals.css'

const notoSerif = Noto_Serif_SC({ subsets: ['chinese-simplified'], variable: '--font-serif', weight: ['400', '700'] })
const notoSans = Noto_Sans_SC({ subsets: ['chinese-simplified'], variable: '--font-sans', weight: ['400', '500', '700'] })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: '智能记事本',
  description: 'AI 驱动的智能记事本',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className={`${notoSerif.variable} ${notoSans.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <div className="min-h-screen" style={{backgroundColor:'#f5f0e8'}}>
          <div className="max-w-[480px] mx-auto min-h-screen flex flex-col" style={{backgroundColor:'#f5f0e8'}}>
            {/* Header */}
            <div className="px-6 pt-5 pb-0 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-gray-900 rounded-xl flex items-center justify-center relative overflow-hidden">
                  <div className="absolute top-1 left-1 right-1 h-0.5 bg-amber-400 rounded-sm" />
                  <div className="absolute top-2.5 left-1 right-2 h-px bg-white/30 rounded-sm"
                    style={{boxShadow:'0 3px 0 rgba(255,255,255,0.3),0 6px 0 rgba(255,255,255,0.3),0 9px 0 rgba(255,255,255,0.3)'}} />
                </div>
                <span className="font-serif font-bold text-lg" style={{color:'#1a1a2e'}}>智能记事本</span>
              </div>
            </div>
            {/* Nav */}
            <NavBar />
            {/* Content */}
            <main className="flex-1 px-6 pt-4 pb-24 max-w-[480px] w-full mx-auto">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
