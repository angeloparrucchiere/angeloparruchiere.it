'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { href: '/area-privata/salone', label: 'Oggi' },
  { href: '/area-privata/salone/calendario', label: 'Calendario' },
  { href: '/area-privata/salone/prenotazioni', label: 'Elenco' },
  { href: '/area-privata/salone/magazzino', label: 'Magazzino' },
]

export function AgendaFrame({ name, children }: { name: string; children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className='min-h-screen bg-ink text-paper'>
      <header className='sticky top-0 z-40 border-b border-paper/10 bg-ink/95 backdrop-blur'>
        <div className='mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4'>
          <Link href='/area-privata/salone' className='inline-flex shrink-0' aria-label='Agenda, oggi'>
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG vettoriale del marchio */}
            <img src='/brand/orizzontale-negativo.svg' alt='Angelo Parrucchiere' width={130} height={33} className='h-7 w-auto' />
          </Link>
          <div className='flex items-center gap-3 text-xs'>
            <span className='hidden text-paper/60 sm:inline'>Ciao, {name}</span>
            <Link href='/' className='text-paper/60 underline-offset-4 hover:underline'>Sito</Link>
            <form action='/api/account/esci' method='post'>
              <button type='submit' className='rounded-full border border-paper/20 px-3 py-1.5 uppercase tracking-[0.12em] text-paper/80'>
                Esci
              </button>
            </form>
          </div>
        </div>
        <nav className='mx-auto flex max-w-5xl gap-1 overflow-x-auto px-3 pb-2' aria-label='Gestionale'>
          {TABS.map((tab) => {
            const active = tab.href === '/area-privata/salone' ? pathname === tab.href : pathname.startsWith(tab.href)
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
                  active ? 'bg-gold-soft text-ink' : 'text-paper/70'
                }`}
              >
                {tab.label}
              </Link>
            )
          })}
        </nav>
      </header>
      <main className='mx-auto max-w-5xl'>{children}</main>
    </div>
  )
}
