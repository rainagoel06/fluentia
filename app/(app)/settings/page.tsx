'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { getSettings, setSettings, getUser, setUser, logout } from '@/lib/store'

export default function Settings() {
  const r = useRouter(); const [s, setS] = useState<any>(null); const [u, setU] = useState<any>({ name: '', email: '' }); const [ok, setOk] = useState(false)
  useEffect(() => { setS(getSettings()); setU(getUser() || u) }, [])
  if (!s) return null

  const T = ({ k, l }: { k: string; l: string }) => (
    <label className="flex items-center justify-between py-2 text-sm font-medium text-dark-ink cursor-pointer">
      {l}
      <input type="checkbox" checked={s[k]} onChange={e => setS({ ...s, [k]: e.target.checked })} className="rounded border-soft-border accent-rich-purple h-4 w-4" />
    </label>
  )

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6 sm:p-10 text-dark-ink">
      <h1 className="font-serif text-3xl font-bold text-dark-ink">Settings</h1>
      
      <section className="card space-y-4 p-6 border-soft-border bg-pure-white shadow-xs rounded-3xl">
        <h2 className="font-bold text-base text-dark-ink border-b border-soft-border pb-2.5">Profile</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-dark-ink uppercase tracking-wider">Name</label>
            <input className="input mt-1" value={u.name} onChange={e => setU({ ...u, name: e.target.value })} placeholder="Name" />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-purple uppercase tracking-wider">Email (Read only)</label>
            <input className="input mt-1 opacity-65 bg-pale-lavender/40 border-soft-border/80 cursor-not-allowed font-medium text-dark-ink" type="email" value={u.email} disabled readOnly placeholder="Email" />
          </div>
        </div>
      </section>

      <section className="card p-6 border-soft-border bg-pure-white shadow-xs rounded-3xl space-y-3">
        <h2 className="font-bold text-base text-dark-ink border-b border-soft-border pb-2.5">Editor</h2>
        <T k="realtime" l="Real-time suggestions" />
        <T k="highlight" l="Suggestion highlighting" />
      </section>

      <section className="card space-y-3 p-6 border-soft-border bg-pure-white shadow-xs rounded-3xl">
        <h2 className="font-bold text-base text-dark-ink border-b border-soft-border pb-2.5">Writing Preferences</h2>
        <div>
          <label className="text-xs font-semibold text-dark-ink uppercase tracking-wider">Default Tone</label>
          <select className="input mt-1" value={s.tone} onChange={e => setS({ ...s, tone: e.target.value })}>
            {['Professional', 'Casual', 'Academic', 'Friendly', 'Formal'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-dark-ink uppercase tracking-wider">Language Variety</label>
          <select className="input mt-1" value={s.language} onChange={e => setS({ ...s, language: e.target.value })}>
            {['English (US)', 'English (UK)'].map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </section>

      <section className="card flex items-center justify-between p-6 border-soft-border bg-pure-white shadow-xs rounded-3xl">
        <div>
          <h2 className="font-bold text-base text-dark-ink">Appearance</h2>
          <p className="text-xs text-muted-purple mt-0.5">Toggle interface dark mode</p>
        </div>
        <div className="flex gap-2">
          {['light', 'dark'].map(t => (
            <button 
              key={t} 
              onClick={() => { const n = { ...s, theme: t }; setS(n); setSettings(n) }} 
              className={s.theme === t ? 'btn-rich !py-1.5 !px-3.5 !text-xs shadow-xs' : 'btn-ghost !py-1.5 !px-3.5 !text-xs'}
            >
              {t === 'light' ? 'Light mode' : 'Dark mode'}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-6 border-soft-border bg-pure-white shadow-xs rounded-3xl space-y-4">
        <h2 className="font-bold text-base text-dark-ink border-b border-soft-border pb-2.5">Account & Session</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-dark-ink">Log out of Fluentia</p>
            <p className="text-xs text-muted-purple mt-0.5">End your current session securely.</p>
          </div>
          <button 
            onClick={() => {
              logout()
              r.push('/')
            }}
            className="btn-ghost !py-2 !px-4 !text-xs text-terra border border-terra/30 hover:bg-terra/10 hover:text-terra font-semibold flex items-center gap-1.5 transition rounded-xl"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
            </svg>
            Log Out
          </button>
        </div>
      </section>

      <div className="flex gap-3 pt-2">
        <button 
          className="btn-rich !py-2.5 !px-6 shadow-md" 
          onClick={() => { setSettings(s); setUser(u); setOk(true); setTimeout(() => setOk(false), 1500) }}
        >
          {ok ? 'Saved ✓' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}
