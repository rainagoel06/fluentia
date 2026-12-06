import './globals.css'
import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Fluentia — Write better. Communicate clearly.', description: 'AI-powered grammar, writing and document correction.' }
const init = `try{if(JSON.parse(localStorage.fl_settings).theme==='dark')document.documentElement.classList.add('dark')}catch(e){}`
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: init }} /></head><body>{children}</body></html>)
}
