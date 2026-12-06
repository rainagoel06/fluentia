'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Logo from '@/components/Logo'
import { getUser } from '@/lib/store'

const F: [string, string][] = [
  ['Grammar & Spell Check', 'Detect grammar, spelling, punctuation, capitalization and sentence-structure errors.'],
  ['Real-Time Auto-Correction', 'Corrections appear while you type, and you decide what to apply.'],
  ['Inline Suggestions', 'Errors are highlighted right in the editor with a suggested fix.'],
  ['Accept / Reject', 'Accept or reject every suggestion individually.'],
  ['Grammar Explanations', 'Understand why something is wrong and why the fix is better.'],
  ['Writing Score', 'A live score across grammar, spelling, clarity, readability and punctuation.'],
  ['Tone & Readability', 'See your tone and reading level, plus sentence length and counts.'],
  ['Document Upload', 'Bring in a text document and analyze it instantly.'],
  ['Correction History', 'Reopen previous documents and their scores.'],
  ['Export', 'Copy or download your corrected text.'],
]

export default function Home() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (getUser()) {
      router.replace('/dashboard')
    } else {
      setLoading(false)
    }
  }, [router])

  if (loading) return null

  return (
    <div className="min-h-screen bg-warm-ivory text-dark-ink">
      <header className="sticky top-0 z-20 border-b border-soft-border bg-pure-white/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-6 py-4">
          <Logo />
          <div className="hidden items-center gap-6 text-sm font-medium sm:flex">
            <a href="#top" className="hover:text-soft-purple transition">Home</a>
            <a href="#features" className="hover:text-soft-purple transition">Features</a>
            <a href="#about" className="hover:text-soft-purple transition">About</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-ghost">Login</Link>
            <Link href="/signup" className="btn-rich shadow-sm">Get Started</Link>
          </div>
        </nav>
      </header>

      <section id="top" className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2">
        <div className="space-y-6">
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl font-bold text-dark-ink">Write Better. Communicate Clearly.</h1>
          <p className="text-lg text-muted-purple leading-relaxed">Fluentia is your AI-powered writing assistant that helps you detect errors, improve clarity, and make every sentence better.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/signup" className="btn-rich !py-3 !px-6 shadow-md">Start Writing</Link>
            <a href="#features" className="btn-ghost !py-3 !px-6">Explore Features</a>
          </div>
        </div>

        <div className="card relative p-8 bg-pure-white border-soft-border shadow-sm rounded-3xl space-y-5">
          <p className="font-serif text-xl leading-9 text-dark-ink">
            <span className="border-b-2 border-soft-purple/80 bg-soft-purple/10 px-1 font-medium">She go</span> to college every day and <span className="border-b-2 border-terra/80 bg-terra/10 px-1">recieve</span> good grades.
          </p>

          <div className="mt-5 w-72 rounded-2xl border border-soft-border bg-pure-white p-4 text-xs shadow-lg space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-rich-purple">
              <span className="grid h-4 w-4 place-items-center rounded-full bg-pastel-yellow text-deep-purple text-[10px]">!</span>
              Spelling Error
            </div>
            <p className="text-xs font-serif pt-1">
              <span className="line-through text-muted-purple/70">everyday</span>
              <span className="mx-2 text-muted-purple">→</span>
              <span className="font-bold text-dark-ink bg-pastel-yellow/50 px-2 py-0.5 rounded border border-pastel-yellow">every day</span>
            </p>
            <div className="flex gap-2 pt-2">
              <button className="btn-rich flex-1 !py-1.5 !text-xs">Accept</button>
              <button className="btn-ghost flex-1 !py-1.5 !text-xs">Reject</button>
              <button className="btn-ghost flex-1 !py-1.5 !text-xs text-soft-purple">Explain</button>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs border-t border-soft-border pt-4">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-rich-purple font-serif text-xl font-bold text-white shadow-xs">92</div>
            <div>
              <p className="font-serif text-lg font-bold text-dark-ink">92/100</p>
              <p className="text-xs text-muted-purple">Writing score</p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1f1629]">Our Features</h2>
            <p className="text-sm text-[#756c7e] mt-1">Everything you need to write with confidence.</p>
          </div>
          <Link href="/signup" className="text-sm font-semibold text-[#4c2775] hover:underline flex items-center gap-1">
            Explore all features →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Grammar Checker */}
          <Link
            href="/signup"
            className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-md transition rounded-3xl p-6 sm:p-7 flex flex-col justify-between cursor-pointer group"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-[#eee8f5] flex items-center justify-center text-[#4c2775]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-[#1f1629] mt-5">Grammar Checker</h3>
              <p className="text-xs sm:text-sm text-[#756c7e] mt-2 leading-relaxed">
                Detect and fix grammar, spelling, punctuation and more.
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#eee8f5] text-[#4c2775] flex items-center justify-center text-sm font-bold mt-6 group-hover:scale-110 transition">
              →
            </div>
          </Link>

          {/* Card 2: AI Rewrite */}
          <Link
            href="/signup"
            className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-md transition rounded-3xl p-6 sm:p-7 flex flex-col justify-between cursor-pointer group"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-[#fbf3d2] flex items-center justify-center text-[#4c2775]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-[#1f1629] mt-5">AI Rewrite</h3>
              <p className="text-xs sm:text-sm text-[#756c7e] mt-2 leading-relaxed">
                Improve clarity, tone and style with smart suggestions.
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#fbf3d2] text-[#4c2775] flex items-center justify-center text-sm font-bold mt-6 group-hover:scale-110 transition">
              →
            </div>
          </Link>

          {/* Card 3: Tone Adjuster */}
          <Link
            href="/signup"
            className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-md transition rounded-3xl p-6 sm:p-7 flex flex-col justify-between cursor-pointer group"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-[#eee8f5] flex items-center justify-center text-[#4c2775]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-[#1f1629] mt-5">Tone Adjuster</h3>
              <p className="text-xs sm:text-sm text-[#756c7e] mt-2 leading-relaxed">
                Make your writing sound just right for your audience.
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#eee8f5] text-[#4c2775] flex items-center justify-center text-sm font-bold mt-6 group-hover:scale-110 transition">
              →
            </div>
          </Link>

          {/* Card 4: Document Upload */}
          <Link
            href="/signup"
            className="bg-white border border-[#e6e2ed] hover:border-[#4c2775]/40 hover:shadow-md transition rounded-3xl p-6 sm:p-7 flex flex-col justify-between cursor-pointer group"
          >
            <div>
              <div className="w-12 h-12 rounded-full bg-[#fbf3d2] flex items-center justify-center text-[#4c2775]">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h3 className="font-bold text-lg text-[#1f1629] mt-5">Document Upload</h3>
              <p className="text-xs sm:text-sm text-[#756c7e] mt-2 leading-relaxed">
                Upload files and get detailed writing suggestions.
              </p>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#fbf3d2] text-[#4c2775] flex items-center justify-center text-sm font-bold mt-6 group-hover:scale-110 transition">
              →
            </div>
          </Link>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="bg-white border border-[#e6e2ed] rounded-3xl p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start">
          {/* Left Column: About Fluentia */}
          <div className="space-y-4">
            <span className="inline-block rounded-full bg-[#eee8f5] px-3.5 py-1 text-xs font-semibold text-[#4c2775]">
              Our Story
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1f1629]">About Fluentia</h2>
            <p className="text-sm text-[#756c7e] leading-relaxed">
              Fluentia was built with a simple goal — to help everyone write better. Whether you're a student, professional, or just someone who loves writing, Fluentia gives you the tools and support to express yourself clearly and confidently.
            </p>
            <div className="pt-2">
              <Link href="/signup" className="text-sm font-semibold text-[#4c2775] hover:underline flex items-center gap-1.5">
                Learn more about us →
              </Link>
            </div>
          </div>

          {/* Right Column: Why Choose Fluentia? */}
          <div className="lg:border-l lg:border-[#e6e2ed] lg:pl-12 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-xl sm:text-2xl font-bold text-[#1f1629]">Why Choose Fluentia?</h3>
              <span className="inline-block rounded-full bg-[#eee8f5] px-3.5 py-1 text-xs font-semibold text-[#4c2775]">
                Features
              </span>
            </div>

            <ul className="space-y-4">
              {[
                'Advanced AI-powered corrections',
                'Supports multiple writing styles',
                'Fast, accurate and reliable',
                'Simple, clean and easy to use',
                'Works across all your devices',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#eee8f5] text-[#4c2775] flex items-center justify-center shrink-0">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-[#4a4254]">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <footer className="border-t border-soft-border py-10 text-xs text-muted-purple bg-pure-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6">
          <Logo />
          <div className="flex flex-wrap gap-6">
            <a href="#top" className="hover:text-dark-ink">Home</a>
            <a href="#features" className="hover:text-dark-ink">Features</a>
            <a href="#about" className="hover:text-dark-ink">About</a>
            <Link href="/login" className="hover:text-dark-ink">Login</Link>
            <a href="#about" className="hover:text-dark-ink">Privacy</a>
            <a href="#about" className="hover:text-dark-ink">Terms</a>
          </div>
          <span>© {new Date().getFullYear()} Fluentia</span>
        </div>
      </footer>
    </div>
  )
}
