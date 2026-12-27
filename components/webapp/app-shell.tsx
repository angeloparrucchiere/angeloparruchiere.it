'use client'

import { Link, usePathname } from '@/i18n/navigation'
import { DemoProvider, useDemo } from '@/components/webapp/demo-store'


const TABS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/servizi', label: 'Servizi', icon: 'list' },
  { href: '/prenota', label: 'Prenota', icon: 'plus' },
  { href: '/appuntamenti', label: 'Agenda', icon: 'calendar' },
  { href: '/account', label: 'Account', icon: 'user' },
] as const

function Icon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox='0 0 24 24' className={className} aria-hidden='true' {...common}>
      {name === 'home' && <path d='M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' />}
      {name === 'list' && <path d='M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01' />}
      {name === 'plus' && <path d='M12 5v14M5 12h14' />}
      {name === 'calendar' && <path d='M4 6h16v15H4zM4 10h16M8 3v4M16 3v4' />}
      {name === 'user' && <path d='M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' />}
    </svg>
  )
}

function Header() {
  const { user } = useDemo()
  return (
    <header className='sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur'>
      <div className='mx-auto flex h-14 max-w-xl items-center justify-between gap-4 px-5'>
        <Link href='/' className='inline-flex shrink-0' aria-label='Angelo Parrucchiere, home'>
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG vettoriale del marchio */}
          <img src='/brand/orizzontale-positivo.svg' alt='Angelo Parrucchiere' width={140} height={36} className='h-8 w-auto' />
        </Link>
        <Link
          href='/account'
          className='flex items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-xs uppercase tracking-[0.12em]'
        >
          <span className='flex h-7 w-7 items-center justify-center rounded-full bg-ink font-display text-sm text-gold-soft'>
            {user ? user.firstName.charAt(0).toUpperCase() : <Icon name='user' className='h-4 w-4' />}
          </span>
          {user ? user.firstName : 'Accedi'}
        </Link>
      </div>
    </header>
  )
}

function TabBar() {
  const pathname = usePathname()
  return (
    <nav
      className='fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 backdrop-blur'
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label='Navigazione'
    >
      <ul className='mx-auto grid max-w-xl grid-cols-5'>
        {TABS.map((tab) => {
          const active = tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href)
          if (tab.icon === 'plus') {
            return (
              <li key={tab.href} className='flex justify-center'>
                <Link
                  href={tab.href}
                  className='-mt-5 flex h-14 w-14 flex-col items-center justify-center rounded-full border border-gold bg-ink text-gold-soft shadow-lg'
                  aria-label={tab.label}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon name='plus' className='h-6 w-6' />
                </Link>
              </li>
            )
          }
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                className={`flex flex-col items-center gap-1 py-2.5 text-[0.62rem] uppercase tracking-[0.14em] ${active ? 'text-ink' : 'text-muted'}`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon name={tab.icon} />
                <span className={active ? 'border-b border-gold' : 'border-b border-transparent'}>{tab.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

const INFO = [
  { href: '/apertura', label: 'Apertura' },
  { href: '/contatti', label: 'Contatti' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/cookie', label: 'Cookie' },
] as const

function InfoLinks() {
  return (
    <nav className='mx-auto max-w-xl px-5 pb-8 pt-12' aria-label='Informazioni'>
      <ul className='flex flex-wrap justify-center gap-x-5 gap-y-2 text-[0.68rem] uppercase tracking-[0.14em] text-muted'>
        {INFO.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className='hover:text-gold'>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <DemoProvider>
      <div className='min-h-screen pb-24'>
        <p className='bg-ink px-4 py-1.5 text-center text-[0.62rem] uppercase tracking-[0.2em] text-gold-soft'>
          Anteprima con dati di prova
        </p>
        <Header />
        <main className='mx-auto max-w-xl'>{children}</main>
        <InfoLinks />
        <TabBar />
      </div>
    </DemoProvider>
  )
}

export { Icon }
