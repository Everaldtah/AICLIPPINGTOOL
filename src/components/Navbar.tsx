'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Scissors, LayoutDashboard, Film, Settings, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/clips', label: 'My Clips', icon: Film },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function Navbar() {
  const path = usePathname()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 bg-clip-bg/80 backdrop-blur-xl border-b border-clip-border">
      <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-purple flex items-center justify-center shadow-glow-sm group-hover:shadow-glow-purple transition-all duration-300">
            <Scissors className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold">
            <span className="gradient-text">Clip</span>
            <span className="text-clip-text">AI</span>
          </span>
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                path.startsWith(href)
                  ? 'bg-clip-purple/20 text-clip-violet border border-clip-purple/30'
                  : 'text-clip-muted hover:text-clip-text hover:bg-clip-card'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <Link href="/dashboard" className="btn-primary text-sm">
          <Zap className="w-4 h-4" />
          Create Clip
        </Link>
      </div>
    </nav>
  )
}
