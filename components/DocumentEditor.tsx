'use client'
import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { check, score as calcLocalScore, stats } from '@/lib/grammar'
import { docs, upd, newDoc, getCurrent, setCurrent, getSettings, Doc, del } from '@/lib/store'
import { Issue, AnalysisResult, EnglishVariant, Severity } from '@/lib/types'

const CLS_MAP: Record<Severity, string> = { 
  error: 'border-b-2 border-terra/80 bg-terra/15 rounded-xs cursor-pointer hover:bg-terra/25 transition-colors', 
  warning: 'border-b-2 border-amber-500/80 bg-amber-500/15 rounded-xs cursor-pointer hover:bg-amber-500/25 transition-colors', 
  style: 'border-b-2 border-soft-purple/80 bg-soft-purple/15 rounded-xs cursor-pointer hover:bg-soft-purple/25 transition-colors' 
}

const SEVERITY_LABEL: Record<Severity, string> = {
  error: 'Error',
  warning: 'Warning',
  style: 'Style Suggestion'
}

const SEVERITY_COLOR: Record<Severity, string> = {
  error: 'text-terra bg-terra/10 border-terra/20',
  warning: 'text-amber-700 bg-amber-50 border-amber-200',
  style: 'text-rich-purple bg-pale-lavender border-soft-purple/30'
}

const keyOf = (i: Issue) => `${i.start}:${i.end}:${i.original}:${i.correction}`
const FONT = 'font-serif text-[19px] leading-8 p-6 sm:p-10 whitespace-pre-wrap break-words text-dark-ink'

export default function DocumentEditor({ showDocSelector = false }: { showDocSelector?: boolean }) {
  const [id, setId] = useState('')
  const [text, setText] = useState('')
  const [title, setTitle] = useState('')
  const [snap, setSnap] = useState('')
  const [fixes, setFixes] = useState(0)
  const [ign, setIgn] = useState<string[]>([])
  const [pop, setPop] = useState<{ issue: Issue; x: number; y: number } | null>(null)
  const [variant, setVariant] = useState<EnglishVariant>('american')
  const [auto, setAuto] = useState(false)
  const [msg, setMsg] = useState('')
  const [set, setSet] = useState(getSettings())
  const [tipDismissed, setTipDismissed] = useState(false)
  const [docList, setDocList] = useState<Doc[]>([])

  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const refreshList = useCallback(() => {
    setDocList(docs())
  }, [])

  const load = useCallback(() => {
    refreshList()
    let all = docs()
    let d = all.find(x => x.id === getCurrent())
    if (!d) { 
      if (all.length > 0) {
        d = all[0]
        setCurrent(d.id)
      } else {
        d = newDoc() 
      }
    }
    setId(d.id)
    setText(d.text)
    setSnap(d.text)
    setTitle(d.title)
    setFixes(d.fixes)
    setIgn([])
    setPop(null)
    setAuto(false)
    setSet(getSettings())
  }, [refreshList])

  useEffect(() => { 
    load()
    window.addEventListener('fl-doc', load)
    window.addEventListener('storage', load)
    return () => {
      window.removeEventListener('fl-doc', load)
      window.removeEventListener('storage', load)
    }
  }, [load])

  const switchDoc = (targetId: string) => {
    setCurrent(targetId)
    const d = docs().find(x => x.id === targetId)
    if (d) {
      setId(d.id); setText(d.text); setSnap(d.text); setTitle(d.title); setFixes(d.fixes); setIgn([]); setPop(null); setAuto(false)
    }
  }

  const handleCreateDoc = () => {
    const d = newDoc()
    setCurrent(d.id)
    load()
    flash('New document created')
  }

  const handleDeleteDoc = (docId: string, docTitle: string) => {
    if (confirm(`Delete "${docTitle}"?`)) {
      del(docId)
      refreshList()
      const remaining = docs()
      if (remaining.length > 0) {
        switchDoc(remaining[0].id)
      } else {
        handleCreateDoc()
      }
    }
  }

  const [aiAnalysis, setAiAnalysis] = useState<AnalysisResult | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [polishing, setPolishing] = useState(false)

  // Groq Llama 3.3 70B AI Writing Analysis Integration (600ms debounced with AbortController)
  useEffect(() => {
    if (!text || !text.trim()) {
      setAiAnalysis(null)
      setAnalyzing(false)
      return
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    const controller = new AbortController()
    abortControllerRef.current = controller

    const timer = setTimeout(async () => {
      setAnalyzing(true)
      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, variant }),
          signal: controller.signal
        })
        if (res.ok) {
          const data: AnalysisResult = await res.json()
          setAiAnalysis(data)
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error('Groq AI error:', err)
        }
      } finally {
        if (!controller.signal.aborted) {
          setAnalyzing(false)
        }
      }
    }, 350)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [text, variant])

  const localIssues = useMemo(() => (set.realtime || text === snap ? check(text) : []).filter(i => !ign.includes(keyOf(i))), [text, snap, ign, set.realtime])
  
  // Combine real-time instant local issues and deep AI analysis issues seamlessly
  const issues = useMemo(() => {
    const ai = aiAnalysis && aiAnalysis.issues ? aiAnalysis.issues.filter(i => !ign.includes(keyOf(i))) : []
    const loc = localIssues.filter(i => !ign.includes(keyOf(i)))
    if (!ai.length) return loc
    if (!loc.length) return ai

    const merged = [...ai]
    for (const l of loc) {
      const overlap = merged.some(a => (l.start >= a.start && l.start < a.end) || (a.start >= l.start && a.start < l.end))
      if (!overlap) {
        merged.push(l)
      }
    }
    merged.sort((a, b) => a.start - b.start)
    return merged
  }, [aiAnalysis, localIssues, ign])

  const localSc = useMemo(() => calcLocalScore(text, issues), [text, issues])
  
  // Health scores: Use Groq stats if available, fallback to local math
  const sc = useMemo(() => {
    if (!text || !text.trim()) {
      return { overallScore: 0, summary: 'No text entered.', issues: [], stats: { grammar: 0, spelling: 0, punctuation: 0, clarity: 0, readability: 0, tone: 0 } }
    }
    if (aiAnalysis) {
      return {
        overallScore: aiAnalysis.overallScore,
        summary: aiAnalysis.summary,
        issues: aiAnalysis.issues,
        stats: aiAnalysis.stats
      }
    }
    return {
      overallScore: localSc.total,
      summary: issues.length === 0 ? 'Your text is clear and error-free.' : `Found ${issues.length} potential improvements.`,
      issues,
      stats: {
        grammar: localSc.grammar,
        spelling: localSc.spelling,
        punctuation: localSc.punctuation,
        clarity: localSc.clarity,
        readability: localSc.readability,
        tone: localSc.tone
      }
    }
  }, [aiAnalysis, localSc, text, issues])

  const st = stats(text)

  useEffect(() => { 
    if (id) {
      const hasText = Boolean(text && text.trim())
      upd(id, {
        title,
        text,
        score: hasText ? sc.overallScore : 0,
        grammar: hasText ? sc.stats.grammar : 0,
        clarity: hasText ? sc.stats.clarity : 0,
        readability: hasText ? sc.stats.readability : 0,
        fixes
      })
      refreshList()
    }
  }, [title, text, sc.overallScore, sc.stats.grammar, sc.stats.clarity, sc.stats.readability, fixes, id, refreshList])

  const handleAiPolish = async () => {
    if (!text || !text.trim()) return flash('Please write some text first')
    setPolishing(true)
    flash('Groq AI is polishing your writing...')
    try {
      const res = await fetch('/api/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, goal: 'improve', variant })
      })
      if (res.ok) {
        const data = await res.json()
        if (data.rewritten) {
          setText(data.rewritten)
          setSnap(data.rewritten)
          flash('Text polished with Groq AI!')
        }
      }
    } catch (e) {
      flash('AI Polish failed. Check network.')
    } finally {
      setPolishing(false)
    }
  }

  const handleSave = () => {
    if (id) {
      let docTitle = title && title.trim() ? title.trim() : ''
      if (!docTitle || docTitle.toLowerCase() === 'untitled document' || docTitle.toLowerCase() === 'untitled') {
        docTitle = text && text.trim() ? (text.trim().slice(0, 32) + (text.trim().length > 32 ? '...' : '')) : ''
        setTitle(docTitle)
      }
      const hasText = Boolean(text && text.trim())
      upd(id, {
        title: docTitle,
        text,
        score: hasText ? sc.overallScore : 0,
        grammar: hasText ? sc.stats.grammar : 0,
        clarity: hasText ? sc.stats.clarity : 0,
        readability: hasText ? sc.stats.readability : 0,
        fixes,
        updated: Date.now()
      })
      refreshList()
      flash('Document saved to History!')
    }
  }

  const handleClear = () => {
    if (id && text && text.trim()) {
      let docTitle = title && title.trim() ? title.trim() : ''
      if (!docTitle || docTitle.toLowerCase() === 'untitled document' || docTitle.toLowerCase() === 'untitled') {
        docTitle = text.trim().slice(0, 32) + (text.trim().length > 32 ? '...' : '')
      }
      upd(id, {
        title: docTitle,
        text,
        score: sc.overallScore,
        grammar: sc.stats.grammar,
        clarity: sc.stats.clarity,
        readability: sc.stats.readability,
        fixes,
        updated: Date.now()
      })
      const fresh = newDoc('', '')
      setId(fresh.id)
      setCurrent(fresh.id)
    }
    setText('')
    setSnap('')
    setTitle('')
    setFixes(0)
    setIgn([])
    setPop(null)
    setAuto(false)
    setAiAnalysis(null)
    refreshList()
    flash('Editor cleared!')
  }

  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(''), 2500) }

  const applyFixes = (items: Issue[]) => { 
    if (!items || items.length === 0) return
    let t = text; 
    [...items].sort((a, b) => b.start - a.start).forEach(i => { 
      t = t.slice(0, i.start) + i.correction + t.slice(i.end) 
    }); 
    setText(t)
    setSnap(t)
    setFixes(f => f + items.length)
    setPop(null) 
  }

  const handleAutoCorrect = () => {
    if (!text || !text.trim()) {
      return flash('Please write or paste text to auto-correct.')
    }
    if (!issues || issues.length === 0) {
      return flash('No issues found! Your text is clean and error-free.')
    }
    const count = issues.length
    applyFixes(issues)
    setAuto(false)
    flash(`Auto-corrected ${count} issue${count === 1 ? '' : 's'}!`)
  }

  const rejectFix = (i: Issue) => { 
    setIgn(p => [...p, keyOf(i)])
    setPop(null) 
  }

  const handleTextAreaClick = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    const t = e.currentTarget
    const pos = t.selectionStart
    const found = t.selectionStart === t.selectionEnd ? issues.find(x => pos >= x.start && pos <= x.end) : null
    const b = box.current!.getBoundingClientRect()
    
    if (found) {
      setPop({ 
        issue: found, 
        x: Math.max(8, Math.min(e.clientX - b.left, b.width - 340)), 
        y: e.clientY - b.top + 20 
      })
    } else {
      setPop(null)
    }
  }

  // Build highlighted text background overlay
  const parts: any[] = []
  let lastPos = 0
  issues.forEach(i => { 
    parts.push(text.slice(lastPos, i.start))
    parts.push(
      <span key={i.id || `${i.start}_${i.end}`} className={set.highlight ? CLS_MAP[i.severity] : ''}>
        {text.slice(i.start, i.end)}
      </span>
    )
    lastPos = i.end 
  })
  parts.push(text.slice(lastPos) + '\n')
  const autoFixable = issues.filter(i => i.confidence >= 0.85)

  const [extracting, setExtracting] = useState(false)

  const uploadFile = async (f?: File) => { 
    if (!f) return
    const allowed = /\.(txt|md|docx|pdf)$/i
    if (!allowed.test(f.name)) return flash('Supported formats: .txt, .md, .docx, .pdf')

    setExtracting(true)
    flash(`Extracting text from ${f.name}...`)
    try {
      const formData = new FormData()
      formData.append('file', f)
      const res = await fetch('/api/extract-text', {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      if (res.ok && data.text) {
        setText(data.text)
        setSnap(data.text)
        if (data.filename) {
          setTitle(data.filename)
        }
        flash(`Extracted ${data.wordCount || 0} words from ${f.name}!`)
      } else {
        flash(data.error || 'Text extraction failed.')
      }
    } catch (e) {
      flash('File extraction failed. Check file format.')
    } finally {
      setExtracting(false)
    }
  }

  const isUntitled = !title || title.trim() === '' || title.trim().toLowerCase() === 'untitled document' || title.trim().toLowerCase() === 'untitled'

  return (
    <div className="flex min-h-screen flex-col bg-warm-ivory text-dark-ink p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Document Header & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-soft-border bg-pure-white px-5 py-3.5 shadow-xs">
        {/* Left: Document Title & Live Status */}
        <div className="flex flex-wrap items-center gap-3 min-w-0 flex-1">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pale-lavender/60 text-rich-purple">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <input 
              value={isUntitled ? '' : title} 
              onChange={e => setTitle(e.target.value)}
              onBlur={e => { if (!e.target.value.trim()) setTitle('') }} 
              className={`min-w-0 bg-transparent text-base outline-none hover:bg-pale-lavender/30 focus:bg-pale-lavender/40 px-2.5 py-1 rounded-lg transition ${
                isUntitled 
                  ? 'text-muted-purple/50 italic font-normal placeholder:text-muted-purple/50' 
                  : 'text-dark-ink font-semibold not-italic'
              }`}
              placeholder="Document title..."
              aria-label="Document name" 
            />
            <svg className="h-3.5 w-3.5 text-muted-purple/60 shrink-0 cursor-pointer hover:text-dark-ink transition" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </div>
          


          {analyzing && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rich-purple/10 border border-rich-purple/20 px-3 py-1 text-[11px] font-medium text-rich-purple animate-pulse">
              <span className="h-1.5 w-1.5 rounded-full bg-rich-purple"></span>
              Groq Llama 3.3 Analyzing...
            </span>
          )}
        </div>

        {/* Right: Primary AI Action CTAs */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button 
            disabled={polishing}
            className="flex items-center gap-2 rounded-xl bg-deep-purple text-white px-4 py-2 text-xs font-semibold shadow-xs transition hover:bg-rich-purple disabled:opacity-50" 
            onClick={handleAiPolish}
          >
            <svg className={`h-4 w-4 text-pastel-yellow ${polishing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            {polishing ? 'Polishing...' : 'Groq AI Polish'}
          </button>
          <button 
            className="flex items-center gap-2 rounded-xl border border-soft-purple/30 bg-pale-lavender/40 px-4 py-2 text-xs font-semibold text-rich-purple transition hover:bg-rich-purple hover:text-white cursor-pointer active:scale-95" 
            onClick={handleAutoCorrect}
            title="Instantly apply all grammar, spelling, and punctuation fixes"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            Auto Correct
          </button>
        </div>
      </div>

      {msg && (
        <div className="rounded-xl border border-pastel-yellow bg-pastel-yellow/30 px-4 py-2 text-center text-xs font-semibold text-deep-purple animate-in fade-in duration-200">
          {msg}
        </div>
      )}

      {auto && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-soft-purple/30 bg-pale-lavender/60 px-5 py-3 text-xs font-medium text-dark-ink">
          <div className="flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-rich-purple text-white text-[10px]">✨</span>
            <span>{issues.length} correction{issues.length === 1 ? '' : 's'} available to auto-apply.</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-rich !py-1.5 !px-4 !text-xs" disabled={!issues.length} onClick={handleAutoCorrect}>
              Apply All Corrections
            </button>
            <button className="btn-ghost !py-1.5 !px-3 !text-xs" onClick={() => list.current?.scrollIntoView({ behavior: 'smooth' })}>
              Review
            </button>
            <button onClick={() => setAuto(false)} className="text-muted-purple hover:text-dark-ink ml-2 text-xs">Dismiss</button>
          </div>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="flex flex-1 flex-col gap-6 lg:flex-row">
        {/* Document Editor Studio Main Column */}
        <div className="flex-1 space-y-6">
          <div className="rounded-3xl border border-soft-border bg-pure-white shadow-sm overflow-hidden flex flex-col">
            {/* Formatting & Document Utility Toolbar */}
            <div className="flex flex-wrap items-center justify-between border-b border-soft-border bg-warm-ivory/30 px-5 py-2.5 text-xs text-muted-purple gap-2">
              <div className="flex flex-wrap items-center gap-1">
                <select className="bg-transparent font-medium text-dark-ink outline-none mr-2 pr-1 cursor-pointer">
                  <option>Normal</option>
                  <option>Heading 1</option>
                  <option>Heading 2</option>
                  <option>Subheading</option>
                </select>
                <div className="h-4 w-px bg-soft-border mx-1"></div>
                <button className="h-7 w-7 rounded-lg hover:bg-pale-lavender/60 font-serif font-bold text-dark-ink transition">B</button>
                <button className="h-7 w-7 rounded-lg hover:bg-pale-lavender/60 font-serif italic text-dark-ink transition">I</button>
                <button className="h-7 w-7 rounded-lg hover:bg-pale-lavender/60 font-serif underline text-dark-ink transition">U</button>
                <button className="h-7 w-7 rounded-lg hover:bg-pale-lavender/60 font-serif line-through text-dark-ink transition">S</button>
                <div className="h-4 w-px bg-soft-border mx-1"></div>
                <button className="h-7 w-7 rounded-lg hover:bg-pale-lavender/60 transition">≡</button>
                <button className="h-7 w-7 rounded-lg hover:bg-pale-lavender/60 transition">⋮≡</button>
                <button className="h-7 w-7 rounded-lg hover:bg-pale-lavender/60 transition">1.</button>
              </div>

              {/* Utility Tools: Save to History, Upload, Copy, Clear */}
              <div className="flex items-center gap-1.5 border-l border-soft-border/60 pl-3">
                <button 
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold text-deep-purple bg-pastel-yellow border border-pastel-yellow/90 hover:bg-pastel-yellow/80 transition shadow-2xs" 
                  onClick={handleSave}
                  title="Save document to History"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 01-2 2v9a2 2 0 012 2h14a2 2 0 012-2V9a2 2 0 01-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  <span>Save</span>
                </button>

                <button 
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-muted-purple hover:bg-pale-lavender/60 hover:text-dark-ink transition" 
                  onClick={() => file.current?.click()}
                  title="Upload text file"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>Upload</span>
                </button>
                <input ref={file} type="file" accept=".txt,.md,.docx,.pdf" hidden onChange={e => { uploadFile(e.target.files?.[0]); e.target.value = '' }} />

                <button 
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-muted-purple hover:bg-pale-lavender/60 hover:text-dark-ink transition" 
                  onClick={() => { navigator.clipboard.writeText(text); flash('Copied text to clipboard') }}
                  title="Copy to clipboard"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Copy</span>
                </button>

                <button 
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-terra/80 hover:bg-terra/10 hover:text-terra transition" 
                  onClick={handleClear}
                  title="Clear document"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Document Workspace Area */}
            <div ref={box} className="relative min-h-[55vh] flex-1">
              <div aria-hidden className={'pointer-events-none min-h-[55vh] text-transparent ' + FONT}>
                {parts}
              </div>
              <textarea 
                value={text} 
                onChange={e => { setText(e.target.value); setPop(null) }} 
                onClick={handleTextAreaClick} 
                placeholder="Start writing, or paste your text here to analyze grammar, spelling, punctuation, clarity, and overall writing health..." 
                spellCheck={false} 
                className={'absolute inset-0 h-full w-full resize-none bg-transparent outline-none ' + FONT} 
              />

              {/* Floating Inline Suggestion Popover */}
              {pop && (
                <div 
                  className="absolute z-20 w-80 rounded-2xl border border-soft-border bg-pure-white p-4 text-xs shadow-xl animate-in fade-in zoom-in-95 duration-150" 
                  style={{ left: pop.x, top: pop.y }}
                >
                  <div className="flex items-center justify-between border-b border-soft-border pb-2.5">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${SEVERITY_COLOR[pop.issue.severity]}`}>
                        {SEVERITY_LABEL[pop.issue.severity]}
                      </span>
                      <span className="text-muted-purple capitalize text-[11px] font-semibold">({pop.issue.category})</span>
                    </div>
                    <button onClick={() => setPop(null)} className="text-muted-purple hover:text-dark-ink text-sm">×</button>
                  </div>

                  <div className="my-3 font-serif text-sm">
                    <span className="line-through text-muted-purple/70">{pop.issue.original}</span>
                    <span className="mx-2 text-muted-purple">→</span>
                    <span className="font-bold text-dark-ink bg-pastel-yellow/50 px-2 py-0.5 rounded-md border border-pastel-yellow/70">
                      "{pop.issue.correction || '(remove)'}"
                    </span>
                  </div>

                  {pop.issue.explanation && (
                    <p className="mb-3 text-[11px] leading-relaxed text-muted-purple bg-warm-ivory p-2.5 rounded-xl border border-soft-border">
                      {pop.issue.explanation}
                    </p>
                  )}

                  {pop.issue.alternatives && pop.issue.alternatives.length > 0 && (
                    <div className="mb-3 space-y-1">
                      <span className="text-[10px] font-semibold text-muted-purple uppercase">Alternatives:</span>
                      <div className="flex flex-wrap gap-1">
                        {pop.issue.alternatives.map((alt, idx) => (
                          <button
                            key={idx}
                            onClick={() => applyFixes([{ ...pop.issue, correction: alt }])}
                            className="bg-pale-lavender/50 hover:bg-pale-lavender text-rich-purple text-[11px] px-2 py-0.5 rounded-md font-medium transition"
                          >
                            {alt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button className="btn-rich flex-1 !py-1.5 !text-xs" onClick={() => applyFixes([pop.issue])}>Accept</button>
                    <button className="btn-ghost flex-1 !py-1.5 !text-xs" onClick={() => rejectFix(pop.issue)}>Ignore</button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Editor Pro-Tip Bar */}
            {!tipDismissed && (
              <div className="flex items-center justify-between border-t border-soft-border bg-pale-lavender/30 px-6 py-2.5 text-xs text-muted-purple">
                <div className="flex items-center gap-2">
                  <span className="text-soft-purple font-bold">✨ Pro tip:</span>
                  <span>Use Groq AI Polish to instantly enhance tone, clarity, and flow!</span>
                </div>
                <button onClick={() => setTipDismissed(true)} className="text-muted-purple hover:text-dark-ink text-sm font-bold">×</button>
              </div>
            )}
          </div>

          {/* Suggestions List Section at Bottom of Text */}
          <div ref={list} className="rounded-3xl border border-soft-border bg-pure-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-pastel-yellow/80 text-deep-purple text-xs font-bold">✨</span>
                <p className="text-sm font-bold uppercase tracking-wider text-dark-ink">Suggestions ({issues.length})</p>
              </div>
              {issues.length > 0 && (
                <button onClick={() => applyFixes(issues)} className="btn-butter !py-1.5 !px-4 !text-xs font-bold shadow-xs">
                  Apply All Suggestions
                </button>
              )}
            </div>

            {!issues.length ? (
              <p className="text-xs text-muted-purple italic bg-warm-ivory/50 p-4 rounded-2xl border border-soft-border">
                {st.words === 0 
                  ? 'Start typing to see AI writing suggestions.' 
                  : 'No issues found! Your text is standard, clean, and well-structured.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                {issues.map(i => (
                  <div key={i.id || `${i.start}_${i.end}`} className="rounded-2xl border border-pastel-yellow/80 bg-soft-butter p-4 text-xs shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${SEVERITY_COLOR[i.severity]}`}>
                        {SEVERITY_LABEL[i.severity]} • {i.category}
                      </span>
                      {i.confidence && (
                        <span className="text-[10px] text-muted-purple font-medium">
                          {Math.round(i.confidence * 100)}% confidence
                        </span>
                      )}
                    </div>
                    <p className="font-serif text-sm">
                      <s className="opacity-60 text-muted-purple">{i.original}</s>
                      <span className="mx-2 text-muted-purple">→</span>
                      <b className="text-dark-ink bg-pastel-yellow/70 px-2 py-0.5 rounded-md border border-pastel-yellow">
                        {i.correction || '(remove)'}
                      </b>
                    </p>
                    {i.explanation && (
                      <p className="text-[11px] text-muted-purple/90 leading-tight">
                        {i.explanation}
                      </p>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      <button className="btn-butter flex-1 !py-1.5 !text-xs shadow-xs font-bold" onClick={() => applyFixes([i])}>Accept</button>
                      <button className="btn-ghost flex-1 !py-1.5 !text-xs" onClick={() => rejectFix(i)}>Ignore</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Writing Health Inspector Panel (Right Sidebar) */}
        <aside className="w-full space-y-6 rounded-3xl border border-soft-border bg-pure-white p-6 shadow-xs lg:w-80 shrink-0">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-soft-border pb-4">
            <h3 className="font-serif text-lg font-bold text-dark-ink">Writing Health</h3>
            <button 
              onClick={() => list.current?.scrollIntoView({ behavior: 'smooth' })} 
              className="text-xs font-semibold text-rich-purple hover:underline flex items-center gap-1 transition"
            >
              View details →
            </button>
          </div>

          {/* Quick Stats Pill Strip: Pencil, Word Count & Score Badge */}
          <div className="flex items-center gap-2 py-1 border-b border-soft-border/60 pb-3">
            <svg className="h-4 w-4 text-muted-purple/70 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pale-lavender/60 border border-soft-purple/20 px-3 py-1 text-xs font-semibold text-dark-ink shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-rich-purple"></span>
              {st.words} words
            </span>
            {st.words > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-pastel-yellow/90 border border-pastel-yellow px-3 py-1 text-xs font-bold text-deep-purple shadow-2xs">
                <svg className="h-3.5 w-3.5 fill-current text-deep-purple" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                Score {sc.overallScore}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-pale-lavender/40 border border-soft-border px-3 py-1 text-xs font-medium text-muted-purple shadow-2xs">
                Score --
              </span>
            )}
          </div>

          {/* Donut Chart / Score Wheel & Badge */}
          {st.words === 0 ? (
            <div className="flex items-center gap-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-pale-lavender/60"
                    strokeWidth="3.6"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-serif text-2xl font-bold leading-none text-muted-purple/60">--</span>
                  <span className="font-sans text-[11px] font-medium text-muted-purple/60 pt-0.5">/100</span>
                </div>
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-pale-lavender/60 border border-soft-border px-2.5 py-1 text-[11px] font-bold text-muted-purple">
                  ✍️ Ready
                </span>
                <p className="text-xs font-serif text-muted-purple pt-1">Writing Health</p>
                <p className="text-base font-serif font-bold text-dark-ink leading-tight">
                  Start writing...
                </p>
                <p className="text-[11px] text-muted-purple/90 leading-tight">
                  Type or paste text to see real-time health analysis.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                  {/* Background Track Circle */}
                  <path
                    className="text-pastel-yellow/80"
                    strokeWidth="3.6"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  {/* Progress Fill Circle */}
                  <path
                    className="text-deep-purple transition-all duration-500 ease-out"
                    strokeDasharray={`${sc.overallScore}, 100`}
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                {/* Center Text Container */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-serif text-2xl font-bold leading-none text-dark-ink">{sc.overallScore}</span>
                  <span className="font-sans text-[11px] font-medium text-muted-purple pt-0.5">/100</span>
                </div>
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-pastel-yellow/60 border border-pastel-yellow/80 px-2.5 py-1 text-[11px] font-bold text-deep-purple shadow-xs">
                  ⭐ {sc.overallScore >= 90 ? 'Excellent' : sc.overallScore >= 75 ? 'Good' : 'Needs Review'}
                </span>
                <p className="text-xs font-serif text-muted-purple pt-1">Your writing is</p>
                <p className="text-base font-serif font-bold text-dark-ink leading-tight">
                  {sc.overallScore >= 90 ? 'Excellent!' : sc.overallScore >= 75 ? 'Good!' : 'Needs Review'}
                </p>
                <p className="text-[11px] text-muted-purple/90 leading-tight">
                  {issues.length === 0 ? 'No issues found.' : issues.length <= 3 ? 'Only a few minor issues found.' : `${issues.length} issues need attention.`}
                </p>
              </div>
            </div>
          )}

          {/* 6 Metric Breakdown Rows */}
          <div className="space-y-4 pt-2">
            {[
              {
                name: 'Grammar',
                val: sc.stats.grammar,
                color: 'purple',
                icon: (
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-pale-lavender/70 text-rich-purple shrink-0">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={1.5} />
                    </svg>
                  </div>
                )
              },
              {
                name: 'Spelling',
                val: sc.stats.spelling,
                color: 'purple',
                icon: (
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-pastel-yellow/70 text-amber-700 shrink-0">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </div>
                )
              },
              {
                name: 'Punctuation',
                val: sc.stats.punctuation,
                color: 'yellow',
                icon: (
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-pastel-yellow/70 text-amber-700 shrink-0">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                )
              },
              {
                name: 'Clarity',
                val: sc.stats.clarity,
                color: 'purple',
                icon: (
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-pale-lavender/70 text-rich-purple shrink-0">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                )
              },
              {
                name: 'Readability',
                val: sc.stats.readability,
                color: 'purple',
                icon: (
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-pale-lavender/70 text-rich-purple shrink-0">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                )
              },
              {
                name: 'Tone',
                val: sc.stats.tone,
                color: 'purple',
                icon: (
                  <div className="grid h-6 w-6 place-items-center rounded-full bg-pale-lavender/70 text-rich-purple shrink-0">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                )
              }
            ].map(item => (
              <div key={item.name} className="flex items-center gap-2.5">
                <div className="flex items-center gap-2 w-28 shrink-0">
                  {item.icon}
                  <span className="text-xs font-medium text-dark-ink/80">{item.name}</span>
                </div>
                <div className="flex-1 h-2 rounded-full bg-pale-lavender/60 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${item.color === 'yellow' ? 'bg-pastel-yellow' : 'bg-rich-purple'}`} 
                    style={{ width: `${st.words === 0 ? 0 : item.val}%` }} 
                  />
                </div>
                <span className="text-xs font-bold text-dark-ink w-9 text-right shrink-0">{st.words === 0 ? 0 : item.val}%</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}
