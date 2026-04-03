'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/record', label: '记录', icon: '✏️' },
  { href: '/view', label: '查看', icon: '📋' },
  { href: '/graph', label: '图谱', icon: '📊' },
]

export default function NavBar() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-paper border-t border-ink/10 z-50">
      <div className="max-w-mobile mx-auto px-4">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item flex flex-col items-center gap-1 py-2 px-4 ${
                  isActive ? 'active' : 'text-ink/60'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
