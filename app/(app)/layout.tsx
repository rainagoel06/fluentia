'use client'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import Logo from '@/components/Logo'
import { getUser, newDoc, logout } from '@/lib/store'

export default function Shell({ children }: { children: React.ReactNode }) {
  const r = useRouter(); const path = usePathname(); const [u, setU] = useState<any>(null)
  const [q, setQ] = useState('')
  useEffect(() => { const x = getUser(); if (!x) r.replace('/login'); else setU(x) }, [r])
  if (!u) return null

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: (
      <svg className="h-5 w-5 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    )},
    { href: '/documents', label: 'My Documents', icon: (
      <svg className="h-5 w-5 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    )},
    { href: '/history', label: 'History', icon: (
      <svg className="h-5 w-5 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    )}
  ]

  const create = () => { newDoc(); r.push('/dashboard'); window.dispatchEvent(new Event('fl-doc')) }

  const handleLogout = () => {
    logout()
    r.push('/')
  }

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ')
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    return name.slice(0, 2).toUpperCase()
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-warm-ivory text-dark-ink">
      {/* Sidebar */}
      <aside className="bg-deep-purple text-white p-5 md:sticky md:top-0 md:h-screen md:w-64 md:flex-col md:justify-between flex flex-col justify-between shrink-0 shadow-lg border-r border-white/5">
        <div>
          <div className="flex items-center justify-between py-2">
            <Logo href="/dashboard" light />
          </div>

          <nav className="mt-8 flex flex-col gap-2 text-sm">
            <button 
              onClick={create} 
              className="mb-4 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rich-purple to-soft-purple px-4 py-3 font-medium text-white transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New Document
            </button>

            {navItems.map((item) => {
              const active = path === item.href
              return (
                <Link 
                  key={item.label} 
                  href={item.href} 
                  className={`flex items-center gap-3.5 rounded-xl px-4 py-3 font-medium transition-all ${
                    active 
                      ? 'bg-white/10 text-white font-semibold shadow-inner' 
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* User profile, Settings & Logout */}
        <div className="mt-8 border-t border-white/10 pt-5 space-y-2">
          <div className="flex items-center justify-between gap-3 px-2 mb-2">
            <div className="flex items-center gap-3 min-w-0">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rich-purple text-xs font-bold text-white border border-white/20">
                {getInitials(u.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{u.name}</p>
                <p className="truncate text-[10px] text-white/50">{u.email}</p>
              </div>
            </div>
          </div>

          <Link 
            href="/settings" 
            className={`flex items-center gap-3.5 rounded-xl px-4 py-2.5 font-medium transition-all text-xs ${
              path === '/settings' 
                ? 'bg-white/10 text-white font-semibold shadow-inner' 
                : 'text-white/70 hover:bg-white/5 hover:text-white'
            }`}
          >
            <svg className="h-4 w-4 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-soft-border bg-warm-ivory/80 px-6 py-4 backdrop-blur-md">
          {/* Search bar */}
          <div className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-muted-purple">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input 
              type="text" 
              placeholder="Search or start writing..." 
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="w-full rounded-2xl border border-soft-border bg-pale-lavender/40 py-2.5 pl-10 pr-4 text-xs text-dark-ink outline-none transition placeholder:text-muted-purple/60 focus:border-soft-purple focus:bg-white focus:ring-2 focus:ring-soft-purple/20"
            />
          </div>

          {/* User controls & notifications */}
          <div className="flex items-center gap-3">

            <button className="relative grid h-9 w-9 place-items-center rounded-xl bg-pale-lavender/50 text-muted-purple hover:bg-pale-lavender hover:text-dark-ink transition" aria-label="Notifications">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-pastel-yellow border border-white"></span>
            </button>

            <button 
              onClick={handleLogout}
              title="Logout to main page"
              className="flex items-center gap-2 rounded-full border border-soft-border bg-pale-lavender/40 px-2.5 py-1 hover:bg-pale-lavender transition cursor-pointer"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-deep-purple font-semibold text-xs text-white">
                {getInitials(u.name)}
              </span>
              <svg className="h-3.5 w-3.5 text-muted-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7" />
              </svg>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
