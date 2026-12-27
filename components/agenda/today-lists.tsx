'use client'

import { useState } from 'react'
import {
  ActionButtons,
  AppointmentSheet,
  StatusPill,
  dayText,
  euro,
  timeRange,
  type AgendaRow,
} from '@/components/agenda/appointment-sheet'

export function PendingList({ rows }: { rows: AgendaRow[] }) {
  if (!rows.length) {
    return <p className='rounded-2xl border border-paper/10 px-4 py-4 text-sm text-paper/60'>Nessuna richiesta in attesa.</p>
  }
  return (
    <ul className='space-y-2'>
      {rows.map((row) => (
        <li key={row.id} className='rounded-2xl border border-gold/40 bg-paper/5 p-4'>
          <p className='text-xs uppercase tracking-[0.12em] text-gold-soft first-letter:uppercase'>
            {dayText(row.starts_at)} · {timeRange(row)}
          </p>
          <p className='mt-1 font-display text-2xl'>{row.customer_name}</p>
          <p className='text-sm text-paper/70'>{row.service_name} · {euro(row.service_price_cents)}</p>
          {row.notes && <p className='mt-2 text-sm text-paper/60'>“{row.notes}”</p>}
          <div className='mt-3'>
            <ActionButtons row={row} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function TodayList({ rows }: { rows: AgendaRow[] }) {
  const [open, setOpen] = useState<AgendaRow | null>(null)

  if (!rows.length) {
    return <p className='rounded-2xl border border-paper/10 px-4 py-4 text-sm text-paper/60'>Oggi non ci sono appuntamenti.</p>
  }

  return (
    <>
      <ul className='divide-y divide-paper/10 overflow-hidden rounded-2xl border border-paper/10'>
        {rows.map((row) => (
          <li key={row.id}>
            <button type='button' onClick={() => setOpen(row)} className='flex w-full items-center gap-4 px-4 py-3 text-left'>
              <span className='w-24 shrink-0 font-display text-lg text-gold-soft'>{timeRange(row)}</span>
              <span className='min-w-0 flex-1'>
                <span className='block truncate font-medium'>{row.customer_name}</span>
                <span className='block truncate text-xs text-paper/60'>{row.service_name}</span>
              </span>
              <StatusPill status={row.status} />
            </button>
          </li>
        ))}
      </ul>
      <AppointmentSheet row={open} onClose={() => setOpen(null)} />
    </>
  )
}
