'use client'

import Link from 'next/link'
import { SALON } from '@/lib/site'
import {
  SERVICES,
  STATUS_STYLE,
  STATUS_TEXT,
  dayLabel,
  durationLabel,
  priceLabel,
  serviceById,
  timeLabel,
  todayKey,
  useDemo,
} from '@/components/anteprima/demo-store'

const FEATURED = ['taglio-uomo', 'taglio-barba', 'balayage', 'piega']

export default function AnteprimaHome() {
  const { user, appointments } = useDemo()
  const next = appointments
    .filter((item) => item.date >= todayKey() && (item.status === 'richiesto' || item.status === 'confermato'))
    .sort((a, b) => (a.date + a.startMinutes).localeCompare(b.date + b.startMinutes))[0]
  const nextService = next ? serviceById(next.serviceId) : undefined

  return (
    <>
      <section className='bg-ink px-5 pb-12 pt-10 text-paper'>
        <p className='eyebrow !text-gold-soft'>{user ? `Ciao, ${user.firstName}` : 'Salone di parrucchiere'}</p>
        <h1 className='mt-4 text-5xl leading-[1.05]'>Taglio, colore, cura.</h1>
        <p className='mt-4 max-w-sm text-sm leading-relaxed text-paper/70'>
          Scegli il servizio, il giorno e l&apos;ora. La richiesta arriva subito al salone e ricevi la conferma.
        </p>
        <div className='mt-7 flex flex-wrap gap-3'>
          <Link href='/anteprima/prenota' className='btn-primary !bg-gold-soft !text-ink'>Prenota ora</Link>
          <Link href='/anteprima/servizi' className='btn-secondary border-paper/40 !text-paper'>Listino</Link>
        </div>
      </section>

      {next && nextService && (
        <section className='px-5 pt-6'>
          <Link href='/anteprima/appuntamenti' className='card flex items-center justify-between gap-4 !p-4'>
            <div>
              <p className='eyebrow'>Prossimo appuntamento</p>
              <p className='mt-1 font-display text-2xl'>{nextService.name}</p>
              <p className='text-sm capitalize text-muted'>{dayLabel(next.date)} · {timeLabel(next.startMinutes)}</p>
            </div>
            <span className={`status-pill shrink-0 ${STATUS_STYLE[next.status]}`}>{STATUS_TEXT[next.status]}</span>
          </Link>
        </section>
      )}

      <section className='px-5 pt-10'>
        <div className='flex items-baseline justify-between'>
          <h2 className='text-3xl'>I più richiesti</h2>
          <Link href='/anteprima/servizi' className='text-xs uppercase tracking-[0.14em] text-muted'>Tutti</Link>
        </div>
        <div className='-mx-5 mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2'>
          {FEATURED.map((id, index) => {
            const service = SERVICES.find((item) => item.id === id)!
            return (
              <Link
                key={id}
                href={`/anteprima/prenota?servizio=${id}`}
                className='card flex w-52 shrink-0 snap-start flex-col justify-between gap-6 !p-5'
              >
                <div className='space-y-2'>
                  <p className='text-xs uppercase tracking-[0.22em] text-gold'>0{index + 1}</p>
                  <p className='font-display text-2xl leading-tight'>{service.name}</p>
                  <p className='text-xs leading-relaxed text-muted'>{service.description}</p>
                </div>
                <div className='flex items-baseline justify-between'>
                  <span className='text-xs uppercase tracking-[0.12em] text-muted'>{durationLabel(service.minutes)}</span>
                  <span className='font-display text-xl'>{priceLabel(service.priceCents)}</span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className='mx-5 mt-10 rounded-2xl bg-white px-5 py-8'>
        <p className='eyebrow'>Come funziona</p>
        <ol className='mt-5 space-y-5'>
          {[
            ['Scegli il servizio', 'Vedi subito durata e prezzo.'],
            ['Scegli giorno e ora', 'Il calendario mostra solo gli orari liberi.'],
            ['Ricevi la conferma', 'Email e promemoria, senza telefonate.'],
          ].map(([title, text], index) => (
            <li key={title} className='flex gap-4'>
              <span className='font-display text-3xl leading-none text-gold'>{index + 1}</span>
              <div>
                <p className='font-medium'>{title}</p>
                <p className='text-sm text-muted'>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className='px-5 pt-10'>
        <h2 className='text-3xl'>Orari</h2>
        <ul className='mt-4 divide-y divide-line border-y border-line text-sm'>
          {SALON.hours.map((item) => (
            <li key={item.days} className='flex justify-between py-3'>
              <span>{item.days}</span>
              <span className={item.hours === 'Chiuso' ? 'text-muted' : 'font-medium'}>{item.hours}</span>
            </li>
          ))}
        </ul>
        <p className='mt-4 text-xs text-muted'>{SALON.address.street}, {SALON.address.city}</p>
      </section>
    </>
  )
}
