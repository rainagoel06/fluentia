'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Logo from './Logo'
import { login, signup, getUser } from '@/lib/store'

export default function AuthForm({ mode }: { mode: 'login' | 'signup' | 'forgot' }) {
  const r = useRouter()
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '', terms: false, remember: true })
  const [show, setShow] = useState(false)
  const [err, setErr] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (getUser()) {
      r.replace('/dashboard')
    }
  }, [r])

  const set = (k: string, v: any) => setF(p => ({ ...p, [k]: v }))

  function submit(e: React.FormEvent) {
    e.preventDefault(); const x: Record<string, string> = {}
    if (mode === 'signup' && !f.name.trim()) x.name = 'Full name is required.'
    if (!f.email.trim()) x.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email address.'
    if (mode !== 'forgot') {
      if (!f.pw) x.pw = 'Password is required.'
      else if (mode === 'signup' && f.pw.length < 4) x.pw = 'Password must be at least 4 characters.'
    }
    if (mode === 'signup') { if (f.pw2 !== f.pw) x.pw2 = 'Passwords do not match.'; if (!f.terms) x.terms = 'Please accept the terms.' }
    if (!Object.keys(x).length) {
      if (mode === 'forgot') return setDone(true)
      const m = mode === 'login' ? login(f.email, f.pw, f.remember) : signup(f.name.trim(), f.email, f.pw)
      if (m) {
        x.form = m
      } else {
        window.location.href = '/dashboard'
        return
      }
    }
    setErr(x)
  }

  const handleDemoLogin = (e?: React.MouseEvent) => {
    if (e) e.preventDefault()
    const err = login('demo@fluentia.ai', 'Password123', true)
    if (err) {
      signup('Demo User', 'demo@fluentia.ai', 'Password123')
      login('demo@fluentia.ai', 'Password123', true)
    }
    window.location.href = '/dashboard'
  }

  const E = ({ k }: { k: string }) => (err[k] ? <p className="mt-1 text-xs text-terra font-medium">{err[k]}</p> : null)
  const title = { login: 'Welcome back', signup: 'Create your account', forgot: 'Reset your password' }[mode]

  return (
    <main className="grid min-h-screen place-items-center p-4 bg-warm-ivory text-dark-ink">
      <div className="card w-full max-w-md p-8 sm:p-10 border border-soft-border bg-pure-white shadow-sm rounded-3xl space-y-6">
        <Logo />
        <h1 className="font-serif text-3xl font-bold text-dark-ink pt-2">{title}</h1>
        {done ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-purple leading-relaxed">If an account exists for {f.email}, a reset link has been sent.</p>
            <Link href="/login" className="btn-rich w-full shadow-md">Back to login</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            {err.form && <p className="rounded-xl bg-terra/10 p-3 text-sm text-terra font-medium">{err.form}</p>}
            {mode === 'signup' && <div><label className="text-xs font-semibold text-dark-ink uppercase tracking-wider">Full name</label><input className="input mt-1.5" value={f.name} onChange={e => set('name', e.target.value)} /><E k="name" /></div>}
            <div><label className="text-xs font-semibold text-dark-ink uppercase tracking-wider">Email</label><input type="email" className="input mt-1.5" value={f.email} onChange={e => set('email', e.target.value)} /><E k="email" /></div>
            {mode !== 'forgot' && (
              <div>
                <label className="text-xs font-semibold text-dark-ink uppercase tracking-wider">Password</label>
                <div className="relative">
                  <input type={show ? 'text' : 'password'} className="input mt-1.5 pr-16" value={f.pw} onChange={e => set('pw', e.target.value)} />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3.5 top-4 text-xs font-semibold text-soft-purple">{show ? 'Hide' : 'Show'}</button>
                </div>
                <E k="pw" />
              </div>
            )}
            {mode === 'signup' && <div><label className="text-xs font-semibold text-dark-ink uppercase tracking-wider">Confirm password</label><input type={show ? 'text' : 'password'} className="input mt-1.5" value={f.pw2} onChange={e => set('pw2', e.target.value)} /><E k="pw2" /></div>}
            {mode === 'login' && (
              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-muted-purple cursor-pointer"><input type="checkbox" checked={f.remember} onChange={e => set('remember', e.target.checked)} className="rounded border-soft-border accent-rich-purple" />Remember me</label>
                <Link href="/forgot-password" className="text-rich-purple font-semibold hover:underline">Forgot password?</Link>
              </div>
            )}
            {mode === 'signup' && (
              <div>
                <label className="flex items-center gap-2 text-xs text-muted-purple cursor-pointer"><input type="checkbox" checked={f.terms} onChange={e => set('terms', e.target.checked)} className="rounded border-soft-border accent-rich-purple" />I agree to the Terms and Privacy Policy</label>
                <E k="terms" />
              </div>
            )}
            <button className="btn-rich w-full !py-3 shadow-md mt-2">
              {{ login: 'Login', signup: 'Create Account', forgot: 'Send reset link' }[mode]}
            </button>

            {mode === 'login' && (
              <button
                type="button"
                onClick={handleDemoLogin}
                className="w-full btn-ghost !py-2.5 text-xs font-semibold border-soft-purple/40 text-rich-purple hover:bg-pale-lavender/60 transition mt-2"
              >
                ⚡ Instant Demo Login
              </button>
            )}

            <p className="text-center text-xs text-muted-purple pt-2">
              {mode === 'login' ? <>New to Fluentia? <Link href="/signup" className="text-rich-purple font-semibold hover:underline">Create account</Link></> : <>Already have an account? <Link href="/login" className="text-rich-purple font-semibold hover:underline">Login</Link></>}
            </p>
          </form>
        )}
      </div>
    </main>
  )
}
