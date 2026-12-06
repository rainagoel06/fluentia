import Link from 'next/link'
export default function Logo({ href = '/', light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-pastel-yellow shadow-inner">
        <svg className="h-6 w-6 fill-current text-pastel-yellow" viewBox="0 0 24 24">
          <path d="M20.71 4.04c-2.34-2.34-6.14-2.34-8.49 0l-9.19 9.19c-.39.39-.39 1.02 0 1.41l3.54 3.54c.39.39 1.02.39 1.41 0l9.19-9.19c2.35-2.35 2.35-6.14.34-8.49zm-8.48 4.25l1.41-1.41 4.25 4.25-1.41 1.41-4.25-4.25z"/>
        </svg>
      </div>
      <div>
        <h1 className={`font-serif text-2xl font-bold tracking-tight ${light ? 'text-white' : 'text-dark-ink'}`}>Fluentia</h1>
        <p className={`text-[10px] font-normal tracking-wide ${light ? 'text-white/60' : 'text-muted-purple'}`}>Write better. Communicate clearly.</p>
      </div>
    </Link>
  )
}
