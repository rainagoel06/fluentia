'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Doc, docs, del, upd, newDoc, setCurrent } from '@/lib/store'

export default function DocList({ history }: { history?: boolean }) {
  const r = useRouter(); const [l, setL] = useState<Doc[]>([]); const [q, setQ] = useState('')
  const refresh = () => setL(docs())
  useEffect(() => {
    refresh()
    window.addEventListener('fl-doc', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('fl-doc', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])
  const open = (id: string) => { 
    setCurrent(id); 
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('fl-doc'))
      window.dispatchEvent(new Event('storage'))
    }
    r.push('/documents') 
  }
  const isUntitledTitle = (t?: string) => !t || !t.trim() || t.trim().toLowerCase() === 'untitled document' || t.trim().toLowerCase() === 'untitled' || t.trim() === '3'

  const listToFilter = history 
    ? l.filter(d => d.text && d.text.trim().length > 0) 
    : l.filter(d => !isUntitledTitle(d.title) || (d.text && d.text.trim().length > 0))

  const shown = listToFilter
    .map(d => ({
      ...d,
      displayTitle: !isUntitledTitle(d.title)
        ? d.title.trim()
        : (d.text && d.text.trim() ? d.text.trim().slice(0, 32) + (d.text.trim().length > 32 ? '...' : '') : 'Document')
    }))
    .filter(d => d.displayTitle.toLowerCase().includes(q.toLowerCase()) || d.text.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.updated - a.updated)

  return (
    <div className="mx-auto max-w-4xl p-6 sm:p-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-dark-ink">{history ? 'Correction History' : 'My Documents'}</h1>
        {!history && (
          <button className="btn-rich shrink-0 shadow-md" onClick={() => { const d = newDoc(); open(d.id) }}>
            + New Document
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <input className="input" placeholder="Search documents…" value={q} onChange={e => setQ(e.target.value)} />
      </div>

      <div className="space-y-3">
        {!shown.length && (
          <div className="bg-white border border-[#e6e2ed] rounded-2xl p-8 text-center space-y-2 shadow-xs">
            <p className="font-semibold text-base text-[#1f1629]">{history ? 'No analysis history yet' : 'No documents found'}</p>
            <p className="text-xs text-[#756c7e]">
              {history ? 'Start writing or analyze a document to see your analysis history here.' : 'Create a new document to get started!'}
            </p>
          </div>
        )}
        {shown.map(d => (
          <div key={d.id} className="card flex flex-wrap items-center gap-4 p-5 hover:border-soft-purple/40 transition">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-dark-ink text-base">{d.displayTitle}</p>
              <p className="text-xs text-muted-purple mt-1">
                {new Date(d.updated).toLocaleString()}
                {history && (d.text && d.text.trim() ? ` · Score ${d.score} · ${d.fixes} corrections · ${d.score >= 90 ? 'Excellent' : 'Needs review'}` : ' · No text analyzed')}
              </p>
            </div>
            <button className="btn-rich !py-2 !px-4 !text-xs" onClick={() => open(d.id)}>{history ? 'Continue Editing' : 'Open'}</button>
            {!history && <button className="btn-ghost !py-2 !px-3.5 !text-xs" onClick={() => { const t = prompt('Rename document', d.displayTitle); if (t?.trim()) { upd(d.id, { title: t.trim() }); refresh() } }}>Rename</button>}
            <button className="btn-ghost !py-2 !px-3.5 !text-xs text-terra hover:bg-terra/10" onClick={() => { if (confirm(`Delete "${d.displayTitle}"?`)) { del(d.id); refresh() } }}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}
