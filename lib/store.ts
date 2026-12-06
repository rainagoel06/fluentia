export interface Doc { id: string; title: string; text: string; updated: number; score: number; grammar?: number; clarity?: number; readability?: number; fixes: number }

const DEFAULT_ACCOUNTS = [
  { name: 'Raina Goel', email: 'raina@fluentia.ai', pw: 'Password123' },
  { name: 'Demo User', email: 'demo@fluentia.ai', pw: 'Password123' }
]

const DEMO_DOCS: Doc[] = [
  {
    id: 'demo_1',
    title: 'Welcome to Fluentia',
    text: 'Fluentia is your AI writing assistant. It helps you check grammar, fix typos, and polish sentences in real time.',
    updated: Date.now() - 3600000,
    score: 95,
    grammar: 98,
    clarity: 92,
    readability: 95,
    fixes: 2
  },
  {
    id: 'demo_2',
    title: 'Sample Executive Report',
    text: 'Our team completed the Q3 implementation on schedule and delivered outstanding results across all key metrics.',
    updated: Date.now() - 86400000,
    score: 92,
    grammar: 95,
    clarity: 89,
    readability: 92,
    fixes: 1
  }
]

const g = <T,>(k: string, d: T): T => { 
  try { 
    const v = localStorage.getItem(k); 
    return v ? JSON.parse(v) : d 
  } catch { 
    return d 
  } 
}

const s = (k: string, v: unknown) => { 
  try { 
    localStorage.setItem(k, JSON.stringify(v)) 
  } catch {} 
}

const notifyDocChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('fl-doc'))
    window.dispatchEvent(new Event('storage'))
  }
}

export const getAccounts = (): any[] => {
  const accounts = g<any[]>('fl_accounts', DEFAULT_ACCOUNTS)
  for (const def of DEFAULT_ACCOUNTS) {
    if (!accounts.some(a => a.email.toLowerCase().trim() === def.email.toLowerCase().trim())) {
      accounts.push(def)
    }
  }
  s('fl_accounts', accounts)
  return accounts
}

export const getUser = () => {
  const u = g<{ name: string; email: string } | null>('fl_user', null)
  if (u && typeof document !== 'undefined' && !document.cookie.includes('fl_auth=1')) {
    document.cookie = 'fl_auth=1; path=/; max-age=2592000; SameSite=Lax'
  }
  return u
}

export const setUser = (u: { name: string; email: string }) => {
  s('fl_user', u)
  const accounts = getAccounts()
  const cleanEmail = u.email ? u.email.toLowerCase().trim() : ''
  const updatedAccounts = accounts.map(a => (a.email.toLowerCase().trim() === cleanEmail ? { ...a, name: u.name.trim() } : a))
  s('fl_accounts', updatedAccounts)
  if (typeof document !== 'undefined') {
    document.cookie = 'fl_auth=1; path=/; max-age=2592000; SameSite=Lax'
  }
}

const session = (remember: boolean) => {
  if (typeof document === 'undefined') return
  document.cookie = 'fl_auth=1; path=/; SameSite=Lax' + (remember ? '; max-age=2592000' : '')
}

export function signup(name: string, email: string, pw: string) {
  const accounts = getAccounts()
  const cleanEmail = email.toLowerCase().trim()
  if (accounts.some(x => x.email === cleanEmail)) return 'An account with this email already exists.'
  const newAccount = { name: name.trim(), email: cleanEmail, pw }
  s('fl_accounts', [...accounts, newAccount])
  s('fl_user', { name: newAccount.name, email: newAccount.email })
  s(`fl_docs_${cleanEmail}`, [])
  s(`fl_current_${cleanEmail}`, '')
  session(true)
  notifyDocChange()
  return null
}

export function login(email: string, pw: string, remember: boolean) {
  const accounts = getAccounts()
  const cleanEmail = email.toLowerCase().trim()
  const u = accounts.find(x => x.email === cleanEmail && x.pw === pw)
  if (!u) return 'Incorrect email or password.'
  s('fl_user', { name: u.name, email: u.email })
  session(remember)
  notifyDocChange()
  return null
}

export function logout() { 
  if (typeof window !== 'undefined') {
    localStorage.removeItem('fl_user')
    document.cookie = 'fl_auth=; path=/; max-age=0; SameSite=Lax'
    notifyDocChange()
  }
}

const getUserDocKey = () => {
  const u = getUser()
  if (!u || !u.email) return 'fl_docs_guest'
  return `fl_docs_${u.email.toLowerCase().trim()}`
}

const getUserCurrentKey = () => {
  const u = getUser()
  if (!u || !u.email) return 'fl_current_guest'
  return `fl_current_${u.email.toLowerCase().trim()}`
}

const getUserSettingsKey = () => {
  const u = getUser()
  if (!u || !u.email) return 'fl_settings_guest'
  return `fl_settings_${u.email.toLowerCase().trim()}`
}

export const docs = (): Doc[] => {
  const key = getUserDocKey()
  const user = getUser()
  const initialDefault = (user && (user.email === 'demo@fluentia.ai' || user.email === 'raina@fluentia.ai')) ? DEMO_DOCS : []
  const all = g<Doc[]>(key, initialDefault)
  return all.filter(d => {
    const t = (d.title || '').trim().toLowerCase()
    const txt = (d.text || '').trim().toLowerCase()
    if (t === '3' || txt === '3' || t === 'untitled document' || t === 'untitled') {
      if (!txt || txt === '3' || txt === 'untitled document' || txt === 'untitled') return false
    }
    if (t === '3' && txt === '3') return false
    return true
  })
}

const saveDocs = (d: Doc[]) => {
  const key = getUserDocKey()
  s(key, d)
  notifyDocChange()
}

export function newDoc(text = '', title = ''): Doc {
  const d: Doc = { id: Math.random().toString(36).slice(2, 10), title, text, updated: Date.now(), score: text.trim() ? 100 : 0, fixes: 0 }
  const currentDocs = docs()
  saveDocs([d, ...currentDocs])
  setCurrent(d.id)
  return d
}

export const upd = (id: string, p: Partial<Doc>) => saveDocs(docs().map(d => (d.id === id ? { ...d, ...p, updated: Date.now() } : d)))

export const del = (id: string) => {
  saveDocs(docs().filter(d => d.id !== id))
}

export const getCurrent = (): string => g<string>(getUserCurrentKey(), '')

export const setCurrent = (id: string) => {
  s(getUserCurrentKey(), id)
  notifyDocChange()
}

export const defaults = { realtime: true, highlight: true, tone: 'Professional', language: 'English (US)', theme: 'light' }

export const getSettings = () => ({ ...defaults, ...g<any>(getUserSettingsKey(), {}) })

export const setSettings = (v: any) => { 
  s(getUserSettingsKey(), v)
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', v.theme === 'dark')
  }
}
