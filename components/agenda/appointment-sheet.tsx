'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { STATUS_COLOR, STATUS_TEXT, dayText, euro, timeRange, type AgendaRow } from '@/lib/agenda-format'
import { DEMO_NOTICE, useGestionale } from '@/components/agenda/gestionale-context'

export { dayText, euro, timeRange, type AgendaRow }

function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('00')) return digits.slice(2)
  if (digits.length === 10 && digits.startsWith('3')) return `39${digits}`
  return digits
}

type Action = 'conferma' | 'completa' | 'annulla' | 'rifiuta'

/** Chiama le API staff e ricarica i dati della pagina. */
export function useAppointmentAction() {
  const router = useRouter()
  const { demo } = useGestionale()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function run(id: string, action: Action): Promise<boolean> {
    if (demo) {
      setError(DEMO_NOTICE)
      return false
    }
    setBusy(`${id}:${action}`)
    setError('')
    try {
      const response = await fetch('/api/staff/appuntamenti', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appointmentId: id, action }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok || !body.ok) {
        setError(body.error ?? 'Operazione non riuscita.')
        return false
      }
      router.refresh()
      return true
    } catch {
      setError('Connessione non disponibile. Riprova.')
      return false
    } finally {
      setBusy(null)
    }
  }

  return { run, busy, error }
}

export function StatusPill({ status }: { status: string }) {
  const color = STATUS_COLOR[status] ?? '#635f57'
  return (
    <span
      className='status-pill'
      style={{ color, borderColor: `${color}66`, backgroundColor: `${color}14` }}
    >
      {STATUS_TEXT[status] ?? status}
    </span>
  )
}

/** Pulsanti per cambiare stato, uguali in "Oggi" e nel calendario. */
export function ActionButtons({ row, onDone }: { row: AgendaRow; onDone?: () => void }) {
  const { run, busy, error } = useAppointmentAction()
  const [confirmCancel, setConfirmCancel] = useState(false)

  async function go(action: Action) {
    if (await run(row.id, action)) onDone?.()
  }

  const isBusy = (action: Action) => busy === `${row.id}:${action}`

  return (
    <div className='space-y-2'>
      {row.status === 'richiesto' && (
        <div className='grid grid-cols-2 gap-2'>
          <button type='button' className='btn-primary !bg-gold-soft !text-ink' disabled={Boolean(busy)} onClick={() => go('conferma')}>
            {isBusy('conferma') ? '...' : 'Conferma'}
          </button>
          <button type='button' className='btn-danger' disabled={Boolean(busy)} onClick={() => go('rifiuta')}>
            {isBusy('rifiuta') ? '...' : 'Rifiuta'}
          </button>
        </div>
      )}
      {row.status === 'confermato' && (
        <div className='grid grid-cols-2 gap-2'>
          <button type='button' className='btn-primary !bg-gold-soft !text-ink' disabled={Boolean(busy)} onClick={() => go('completa')}>
            {isBusy('completa') ? '...' : 'Completato'}
          </button>
          {confirmCancel ? (
            <button type='button' className='btn-danger' disabled={Boolean(busy)} onClick={() => go('annulla')}>
              {isBusy('annulla') ? '...' : 'Sì, annulla'}
            </button>
          ) : (
            <button type='button' className='btn-danger' onClick={() => setConfirmCancel(true)}>Annulla</button>
          )}
        </div>
      )}
      {error && <p className='text-sm text-danger' role='alert'>{error}</p>}
    </div>
  )
}

export function AppointmentSheet({ row, onClose }: { row: AgendaRow | null; onClose: () => void }) {
  if (!row) return null
  const phone = row.customer_phone?.trim() ?? ''

  return (
    <div className='fixed inset-0 z-50 flex items-end justify-center bg-black/60' onClick={onClose} role='presentation'>
      <div
        className='w-full max-w-lg rounded-t-3xl border-t border-gold/40 bg-ink p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] text-paper'
        onClick={(event) => event.stopPropagation()}
        role='dialog'
        aria-modal='true'
        aria-label={`Appuntamento di ${row.customer_name}`}
      >
        <div className='mx-auto mb-5 h-1 w-10 rounded-full bg-paper/20' />
        <div className='flex items-start justify-between gap-4'>
          <div>
            <p className='eyebrow !text-gold-soft first-letter:uppercase'>{dayText(row.starts_at)} · {timeRange(row)}</p>
            <h2 className='mt-2 text-3xl'>{row.customer_name}</h2>
            <p className='text-sm text-paper/70'>{row.service_name} · {euro(row.service_price_cents)}</p>
          </div>
          <StatusPill status={row.status} />
        </div>

        {row.notes && <p className='mt-4 rounded-lg border border-paper/10 bg-paper/5 px-4 py-3 text-sm text-paper/80'>“{row.notes}”</p>}

        <div className='mt-5 grid grid-cols-2 gap-2'>
          {phone ? (
            <>
              <a href={`tel:${phone.replace(/\s/g, '')}`} className='btn-secondary border-paper/30 !text-paper'>Chiama</a>
              <a href={`https://wa.me/${whatsappNumber(phone)}`} target='_blank' rel='noreferrer' className='btn-secondary border-paper/30 !text-paper'>WhatsApp</a>
            </>
          ) : (
            <p className='col-span-2 text-xs text-paper/50'>Nessun telefono nel profilo del cliente.</p>
          )}
          {row.customer_email && (
            <a href={`mailto:${row.customer_email}`} className='col-span-2 truncate text-center text-xs text-paper/60 underline'>{row.customer_email}</a>
          )}
        </div>

        <div className='mt-5'>
          <ActionButtons row={row} onDone={onClose} />
        </div>

        <button type='button' className='mt-4 w-full py-2 text-xs uppercase tracking-[0.16em] text-paper/50' onClick={onClose}>
          Chiudi
        </button>
      </div>
    </div>
  )
}
