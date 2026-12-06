'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useRef, ChangeEvent } from 'react'
import { docs, getUser, newDoc, setCurrent, Doc } from '@/lib/store'

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [inputText, setInputText] = useState('')
  const [userDocs, setUserDocs] = useState<Doc[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const refresh = () => {
    setUser(getUser())
    setUserDocs(docs())
  }

  useEffect(() => {
    refresh()
    window.addEventListener('fl-doc', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('fl-doc', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  const openDoc = (id: string) => {
    setCurrent(id)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('fl-doc'))
    }
    router.push('/documents')
  }

  const handleStartWriting = (mode?: string) => {
    const textToSave = inputText.trim()
    const title = textToSave ? textToSave.slice(0, 30) + '...' : ''
    const doc = newDoc(textToSave, title)
    openDoc(doc.id)
  }

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      if (content) {
        const doc = newDoc(content, file.name.replace(/\.[^/.]+$/, ''))
        openDoc(doc.id)
      }
    }
    reader.readAsText(file)
  }

  // Only documents with actual non-empty text count as analyzed documents!
  const analyzedDocs = userDocs.filter(d => d.text && d.text.trim().length > 0)
  const hasDocs = analyzedDocs.length > 0

  const avgScore = hasDocs 
    ? Math.round(analyzedDocs.reduce((acc, d) => acc + (d.score || 0), 0) / analyzedDocs.length) 
    : 0

  const grammarScore = hasDocs
    ? Math.round(analyzedDocs.reduce((acc, d) => acc + (d.grammar !== undefined ? d.grammar : d.score || 0), 0) / analyzedDocs.length)
    : 0

  const clarityScore = hasDocs
    ? Math.round(analyzedDocs.reduce((acc, d) => acc + (d.clarity !== undefined ? d.clarity : d.score || 0), 0) / analyzedDocs.length)
    : 0

  const readabilityScore = hasDocs
    ? Math.round(analyzedDocs.reduce((acc, d) => acc + (d.readability !== undefined ? d.readability : d.score || 0), 0) / analyzedDocs.length)
    : 0

  const statusTitle = !hasDocs ? 'No analysis yet' : avgScore >= 90 ? 'Excellent flow' : avgScore >= 75 ? 'Good writing health' : 'Needs review'
  const statusDesc = !hasDocs ? 'Analyze a document or start writing to see your writing health.' : avgScore >= 90 ? 'Your writing is clear and consistent.' : 'Review suggestions to improve overall score.'

  return (
    <div className="min-h-screen bg-warm-ivory/40 text-dark-ink p-6 lg:p-10 space-y-8 w-full max-w-6xl mx-auto">
      {/* 1. Your Writing Health Card (TOP) - Always visible, updates in real-time */}
      <div className="bg-white border border-[#e6e2ed] rounded-3xl p-6 sm:p-7 shadow-xs">
        <h2 className="text-lg font-semibold text-[#1f1629] mb-5">Your writing health</h2>
        
        {/* Upper flex: Circular score & status */}
        <div className="flex items-center gap-5 sm:gap-6">
          {/* Circular gauge */}
          <div className="relative w-20 h-20 sm:w-22 sm:h-22 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-[#ece7f5]"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-[#68469d] transition-all duration-500 ease-out"
                strokeDasharray={`${hasDocs ? avgScore : 0}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-2xl sm:text-3xl font-bold text-[#1f1629]">{hasDocs ? avgScore : '--'}</span>
          </div>

          <div>
            <h3 className="text-xl font-bold text-[#4c2775]">{statusTitle}</h3>
            <p className="text-sm text-[#756c7e] mt-0.5">{statusDesc}</p>
          </div>
        </div>

        {/* Line separator */}
        <div className="my-6 border-t border-[#f0ebf5]"></div>

        {/* 3 Metric Columns */}
        <div className="grid grid-cols-3 gap-4 sm:gap-6">
          {/* Grammar */}
          <div>
            <span className="text-xs sm:text-sm text-[#756c7e]">Grammar</span>
            <div className="text-xl sm:text-2xl font-bold text-[#1f1629] mt-0.5">{hasDocs ? `${grammarScore}%` : '--'}</div>
            <div className="w-full bg-[#ebe7f2] h-1.5 sm:h-2 rounded-full mt-2.5 overflow-hidden">
              <div className="bg-[#6e44a4] h-full rounded-full transition-all duration-300" style={{ width: `${hasDocs ? grammarScore : 0}%` }}></div>
            </div>
          </div>

          {/* Clarity */}
          <div>
            <span className="text-xs sm:text-sm text-[#756c7e]">Clarity</span>
            <div className="text-xl sm:text-2xl font-bold text-[#1f1629] mt-0.5">{hasDocs ? `${clarityScore}%` : '--'}</div>
            <div className="w-full bg-[#ebe7f2] h-1.5 sm:h-2 rounded-full mt-2.5 overflow-hidden">
              <div className="bg-[#6e44a4] h-full rounded-full transition-all duration-300" style={{ width: `${hasDocs ? clarityScore : 0}%` }}></div>
            </div>
          </div>

          {/* Readability */}
          <div>
            <span className="text-xs sm:text-sm text-[#756c7e]">Readability</span>
            <div className="text-xl sm:text-2xl font-bold text-[#1f1629] mt-0.5">{hasDocs ? `${readabilityScore}%` : '--'}</div>
            <div className="w-full bg-[#ebe7f2] h-1.5 sm:h-2 rounded-full mt-2.5 overflow-hidden">
              <div className="bg-[#6e44a4] h-full rounded-full transition-all duration-300" style={{ width: `${hasDocs ? readabilityScore : 0}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. What would you like to do? Grid */}
      <div className="space-y-4 pt-2">
        <h2 className="text-xl font-bold text-[#1f1629]">What would you like to do?</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Grammar checker */}
          <div
            onClick={() => handleStartWriting('grammar')}
            className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-sm transition rounded-2xl p-5 cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="text-[#4c2775] group-hover:scale-105 transition transform origin-left">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-base text-[#1f1629]">Grammar checker</h3>
                <p className="text-xs sm:text-sm text-[#756c7e] mt-1">Fix grammar, spelling and punctuation.</p>
              </div>
            </div>
          </div>

          {/* Card 2: AI rewrite */}
          <div
            onClick={() => handleStartWriting('rewrite')}
            className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-sm transition rounded-2xl p-5 cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="text-[#4c2775] group-hover:scale-105 transition transform origin-left">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-base text-[#1f1629]">AI rewrite</h3>
                <p className="text-xs sm:text-sm text-[#756c7e] mt-1">Make sentences clearer and smoother.</p>
              </div>
            </div>
          </div>

          {/* Card 3: Tone adjustment */}
          <div
            onClick={() => handleStartWriting('tone')}
            className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-sm transition rounded-2xl p-5 cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="text-[#4c2775] group-hover:scale-105 transition transform origin-left">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-base text-[#1f1629]">Tone adjustment</h3>
                <p className="text-xs sm:text-sm text-[#756c7e] mt-1">Adapt your writing to your audience.</p>
              </div>
            </div>
          </div>

          {/* Card 4: Check a document */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-sm transition rounded-2xl p-5 cursor-pointer flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="text-[#4c2775] group-hover:scale-105 transition transform origin-left">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-base text-[#1f1629]">Check a document</h3>
                <p className="text-xs sm:text-sm text-[#756c7e] mt-1">Upload a file to review its writing.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden file input for file uploading */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.doc,.docx,.pdf,.md"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* 4. Pick up where you left off */}
      <div className="space-y-4 pt-2 pb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#1f1629]">Pick up where you left off</h2>
          <button
            onClick={() => router.push('/history')}
            className="text-sm font-semibold text-[#4c2775] hover:underline flex items-center gap-1"
          >
            View history →
          </button>
        </div>

        {/* Strictly Top 3 Document item cards */}
        {(() => {
          const recentDocs = userDocs.filter(d => (d.title && d.title.trim() && d.title.trim().toLowerCase() !== 'untitled document' && d.title.trim().toLowerCase() !== 'untitled') || (d.text && d.text.trim()))
          if (recentDocs.length === 0) return null
          return (
            <>
              {recentDocs.slice(0, 3).map((d) => {
                const isUntitledDoc = !d.title || !d.title.trim() || d.title.trim().toLowerCase() === 'untitled document' || d.title.trim().toLowerCase() === 'untitled'
                const displayTitle = !isUntitledDoc
                  ? d.title.trim()
                  : (d.text && d.text.trim() ? d.text.trim().slice(0, 30) + '...' : 'Document')
                return (
                  <div
                    key={d.id}
                    onClick={() => openDoc(d.id)}
                    className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-sm transition rounded-2xl p-4 flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 bg-[#f2ebfb] rounded-xl flex items-center justify-center text-[#4c2775] shrink-0">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-base text-[#1f1629]">{displayTitle}</h3>
                        <p className="text-xs text-[#756c7e] mt-0.5">Last edited {new Date(d.updated).toLocaleDateString()} · {d.text && d.text.trim() ? `Score ${d.score}` : 'No text analyzed'}</p>
                      </div>
                    </div>
                    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                )
              })}

              {recentDocs.length > 3 && (
                <button
                  onClick={() => router.push('/history')}
                  className="w-full text-center text-xs font-semibold text-[#4c2775] hover:text-[#3d1f5e] py-3 bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 rounded-2xl transition shadow-xs mt-1"
                >
                  View all {recentDocs.length} documents in History →
                </button>
              )}
            </>
          )
        })() || (
          <div className="bg-white border border-[#e6e2ed] rounded-2xl p-8 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#f2ebfb] text-[#4c2775] flex items-center justify-center mx-auto">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-base text-[#1f1629]">No recent activity</h3>
            <p className="text-xs text-[#756c7e] max-w-sm mx-auto">You haven't created any documents yet. Choose an action above to start writing!</p>
            <button
              onClick={() => handleStartWriting()}
              className="btn-rich !py-2 !px-5 !text-xs shadow-xs inline-flex"
            >
              Start Writing
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
