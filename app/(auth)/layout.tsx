import Link from 'next/link'
import { Logo } from '@/components/sito/logo'
import { SiteFooter } from '@/components/sito/site-footer'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className='flex min-h-screen flex-col'>
      <header className='sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur'>
        <div className='container-site flex h-16 items-center justify-between gap-4'>
          <Logo />
          <Link
            href='/'
            className='rounded-md border border-line px-3 py-2 text-xs uppercase tracking-[0.12em] text-muted transition hover:border-gold hover:text-ink'
          >
            Torna alla home
          </Link>
        </div>
      </header>
      <main className='flex-1'>{children}</main>
      <SiteFooter />
    </div>
  )
}