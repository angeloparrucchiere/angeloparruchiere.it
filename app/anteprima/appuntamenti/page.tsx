'use client'

import Link from 'next/link'
import { useState } from 'react'
import {
  STATUS_STYLE,
  STATUS_TEXT,
  type DemoAppointment,
  dayLabel,
  priceLabel,
  serviceById,
  timeLabel,
  todayKey,
  useDemo,
} from '@/components/anteprima/demo-store'

export default function AnteprimaAppuntamenti() {
  const { ready, user, appointments, cancel } = useDemo()
  const [tab, setTab] = useState<'prossimi' | 'passati'>('prossimi')
  const [confirming, setConfirming] = useState<string | null>(null)

  if (!ready) return null

  if (!user) {
    return (
      <div className='px-5 pt-10'>
        <p className='eyebrow'>Agenda</p>
        <h1 className='mt-2 text-4xl'>Le tue prenotazioni.</h1>
        <div className='card mt-8 space-y-4'>
          <p className='text-sm text-muted'>Accedi per vedere, spostare o annullare i tuoi appuntamenti.</p>
          <Link href='/anteprima/account' className='btn-primary w-full'>Accedi o registrati</Link>
        </div>
      </div>
    )
  }

  const today = todayKey()
  const sorted = [...appointments].sort((a, b) => (a.date + a.startMinutes).localeCompare(b.date + b.startMinutes))
  const upcoming = sorted.filter((item) => item.date >= today && (item.status === 'richiesto' || item.status === 'confermato'))
  const past = sorted.filter((item) => !upcoming.includes(item)).reverse()
  const list = tab === 'prossimi' ? upcoming : past

  return (
    <div className='px-5 pt-8'>
      <p className='eyebrow'>Agenda</p>
      <h1 className='mt-2 text-4xl'>Le tue prenotazioni.</h1>

      <div className='mt-6 grid grid-cols-2 rounded-full border border-line bg-white p-1'>
        {(['prossimi', 'passati'] as const).map((value) => (
          <button
            key={value}
            type='button'
            onClick={() => setTab(value)}
            className={`rounded-full py-2 text-xs uppercase tracking-[0.12em] ${tab === value ? 'bg-ink text-gold-soft' : 'text-muted'}`}
            aria-pressed={tab === value}
          >
            {value === 'prossimi' ? `Prossimi (${upcoming.length})` : `Storico (${past.length})`}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className='card mt-6 space-y-4 text-center'>
          <p className='text-sm text-muted'>
            {tab === 'prossimi' ? 'Nessun appuntamento in programma.' : 'Ancora nessuna visita.'}
          </p>
          <Link href='/anteprima/prenota' className='btn-primary'>Prenota</Link>
        </div>
      ) : (
        <ul className='mt-6 space-y-3'>
          {list.map((item) => (
            <AppointmentCard
              key={item.id}
              item={item}
              upcoming={tab === 'prossimi'}
              confirming={confirming === item.id}
              onAsk={() => setConfirming(item.id)}
              onKeep={() => setConfirming(null)}
              onCancel={() => {
                cancel(item.id)
                setConfirming(null)
              }}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function AppointmentCard({
  item,
  upcoming,
  confirming,
  onAsk,
  onKeep,
  onCancel,
}: {
  item: DemoAppointment
  upcoming: boolean
  confirming: boolean
  onAsk: () => void
  onKeep: () => void
  onCancel: () => void
}) {
  const service = serviceById(item.serviceId)
  if (!service) return null
  const date = new Date(`${item.date}T12:00:00`)

  return (
    <li className='card !p-0'>
      <div className='flex gap-4 p-4'>
        <div className='flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-ink py-2 text-gold-soft'>
          <span className='text-[0.6rem] uppercase tracking-[0.14em]'>
            {new Intl.DateTimeFormat('it-IT', { month: 'short' }).format(date)}
          </span>
          <span className='font-display text-3xl leading-none'>{date.getDate()}</span>
        </div>
        <div className='min-w-0 flex-1'>
          <p className='font-display text-2xl leading-tight'>{service.name}</p>
          <p className='text-sm capitalize text-muted'>{dayLabel(item.date)} · {timeLabel(item.startMinutes)}</p>
          <div className='mt-2 flex items-center justify-between gap-2'>
            <span className={`status-pill ${STATUS_STYLE[item.status]}`}>{STATUS_TEXT[item.status]}</span>
            <span className='font-display text-lg'>{priceLabel(service.priceCents)}</span>
          </div>
        </div>
      </div>
      {upcoming && (
        <div className='border-t border-line px-4 py-3'>
          {confirming ? (
            <div className='flex items-center justify-between gap-3'>
              <p className='text-sm'>Annullare l&apos;appuntamento?</p>
              <div className='flex gap-2'>
                <button type='button' className='btn-ghost !px-4 !py-2' onClick={onKeep}>No</button>
                <button type='button' className='btn-danger !px-4 !py-2' onClick={onCancel}>Sì, annulla</button>
              </div>
            </div>
          ) : (
            <div className='flex gap-2'>
              <Link href={`/anteprima/prenota?servizio=${item.serviceId}`} className='btn-ghost flex-1 !py-2'>Sposta</Link>
              <button type='button' className='btn-danger flex-1 !py-2' onClick={onAsk}>Annulla</button>
            </div>
          )}
        </div>
      )}
      {!upcoming && item.status === 'completato' && (
        <div className='border-t border-line px-4 py-3'>
          <Link href={`/anteprima/prenota?servizio=${item.serviceId}`} className='btn-ghost w-full !py-2'>Prenota di nuovo</Link>
        </div>
      )}
    </li>
  )
}
