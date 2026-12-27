'use client'

import { EventCalendar, DayGrid, Interaction, List, TimeGrid } from '@event-calendar/react'
import '@event-calendar/react/index.css'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { AppointmentSheet } from '@/components/agenda/appointment-sheet'
import { STATUS_COLOR, type AgendaRow } from '@/lib/agenda-format'
import { useGestionale } from '@/components/agenda/gestionale-context'

const plugins = [TimeGrid, DayGrid, List, Interaction]
const HIDDEN = new Set(['annullato', 'rifiutato'])
const MOVABLE = new Set(['richiesto', 'confermato'])

type DropInfo = { event: { id: string | number; start: Date; end: Date }; revert: () => void }

export function AgendaCalendario({ rows }: { rows: AgendaRow[] }) {
  const router = useRouter()
  const { demo } = useGestionale()
  const [showCancelled, setShowCancelled] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const byId = useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows])

  const events = useMemo(
    () =>
      rows
        .filter((row) => showCancelled || !HIDDEN.has(row.status))
        .map((row) => ({
          id: row.id,
          start: new Date(row.starts_at),
          end: new Date(row.ends_at),
          title: `${row.customer_name} · ${row.service_name}`,
          backgroundColor: STATUS_COLOR[row.status] ?? '#635f57',
          editable: MOVABLE.has(row.status),
        })),
    [rows, showCancelled],
  )

  async function move(info: DropInfo) {
    setMessage('')
    if (demo) {
      setMessage('Anteprima con dati finti: lo spostamento si vede ma non si salva.')
      return
    }
    try {
      const response = await fetch('/api/staff/sposta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointmentId: String(info.event.id),
          startsAt: info.event.start.toISOString(),
          endsAt: info.event.end.toISOString(),
        }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok || !body.ok) {
        info.revert()
        setMessage(body.error ?? 'Spostamento non riuscito.')
        return
      }
      setMessage('Appuntamento spostato. Il cliente riceve una email.')
      router.refresh()
    } catch {
      info.revert()
      setMessage('Connessione non disponibile. Riprova.')
    }
  }

  return (
    <div className='agenda-calendar px-2 pb-6 pt-3'>
      <div className='flex flex-wrap items-center justify-between gap-2 px-2 pb-3 text-xs'>
        <div className='flex flex-wrap gap-3 text-paper/70'>
          <Legend color={STATUS_COLOR.richiesto} label='Da confermare' />
          <Legend color={STATUS_COLOR.confermato} label='Confermato' />
          <Legend color={STATUS_COLOR.completato} label='Completato' />
        </div>
        <button
          type='button'
          onClick={() => setShowCancelled((value) => !value)}
          className='rounded-full border border-paper/20 px-3 py-1 text-paper/70'
          aria-pressed={showCancelled}
        >
          {showCancelled ? 'Nascondi annullati' : 'Mostra annullati'}
        </button>
      </div>

      {message && (
        <p className='mx-2 mb-3 rounded-lg border border-gold/40 bg-gold/10 px-3 py-2 text-sm' role='status'>
          {message}
        </p>
      )}

      <div className='overflow-hidden rounded-2xl bg-paper text-ink'>
        <EventCalendar
          plugins={plugins}
          view='timeGridDay'
          headerToolbar={{ start: 'prev,next today', center: 'title', end: 'timeGridDay,timeGridWeek,dayGridMonth,listWeek' }}
          buttonText={{ today: 'Oggi', timeGridDay: 'Giorno', timeGridWeek: 'Sett.', dayGridMonth: 'Mese', listWeek: 'Lista' }}
          locale='it-IT'
          firstDay={1}
          slotMinTime='08:00'
          slotMaxTime='20:00'
          slotDuration='00:15'
          allDaySlot={false}
          nowIndicator
          editable
          eventStartEditable
          eventDurationEditable
          height='calc(100dvh - 190px)'
          events={events}
          eventClick={(info: { event: { id: string | number } }) => setOpenId(String(info.event.id))}
          eventDrop={(info: DropInfo) => move(info)}
          eventResize={(info: DropInfo) => move(info)}
        />
      </div>

      <AppointmentSheet row={openId ? byId.get(openId) ?? null : null} onClose={() => setOpenId(null)} />
    </div>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className='inline-flex items-center gap-1.5'>
      <span className='h-2.5 w-2.5 rounded-full' style={{ backgroundColor: color }} />
      {label}
    </span>
  )
}
