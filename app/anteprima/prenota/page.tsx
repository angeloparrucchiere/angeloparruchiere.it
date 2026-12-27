'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useMemo, useState } from 'react'
import {
  CATEGORIES,
  SERVICES,
  type DemoAppointment,
  dayLabel,
  durationLabel,
  freeSlots,
  priceLabel,
  serviceById,
  timeLabel,
  toKey,
  todayKey,
  useDemo,
} from '@/components/anteprima/demo-store'

const STEPS = ['Servizio', 'Orario', 'Dati', 'Conferma'] as const
const WEEKDAYS = ['Lu', 'Ma', 'Me', 'Gi', 'Ve', 'Sa', 'Do']

export default function PrenotaPage() {
  return (
    <Suspense fallback={<p className='px-5 pt-8 text-sm text-muted'>Carico...</p>}>
      <Booking />
    </Suspense>
  )
}

function Booking() {
  const params = useSearchParams()
  const initial = serviceById(params.get('servizio') ?? '')?.id ?? ''
  const { user, appointments, signIn, book, ready } = useDemo()

  const [step, setStep] = useState(initial ? 1 : 0)
  const [serviceId, setServiceId] = useState(initial)
  const [date, setDate] = useState('')
  const [start, setStart] = useState<number | null>(null)
  const [notes, setNotes] = useState('')
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', email: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState<DemoAppointment | null>(null)

  const service = serviceById(serviceId)

  const canContinue =
    (step === 0 && Boolean(service)) ||
    (step === 1 && Boolean(date) && start !== null) ||
    step === 2 ||
    step === 3

  function next() {
    setError('')
    if (step === 2 && !user) {
      if (!form.firstName.trim() || !form.lastName.trim()) return setError('Scrivi nome e cognome.')
      if (!/^[+\d\s]{8,}$/.test(form.phone.trim())) return setError('Scrivi un numero di telefono valido.')
      if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError("Scrivi un'email valida.")
      signIn({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim() })
    }
    if (step === 3 && service && start !== null) {
      setDone(book({ serviceId: service.id, date, startMinutes: start, notes }))
      window.scrollTo({ top: 0 })
      return
    }
    setStep((value) => Math.min(value + 1, 3))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (done && service) return <Success appointment={done} />

  return (
    <div className='px-5 pb-28 pt-6'>
      <ol className='grid grid-cols-4 gap-2' aria-label='Passaggi'>
        {STEPS.map((label, index) => (
          <li key={label}>
            <button
              type='button'
              disabled={index > step}
              onClick={() => setStep(index)}
              className='w-full text-left disabled:cursor-default'
              aria-current={index === step ? 'step' : undefined}
            >
              <span className={`block h-0.5 rounded-full ${index <= step ? 'bg-gold' : 'bg-line'}`} />
              <span className={`mt-2 block text-[0.68rem] uppercase tracking-[0.1em] ${index === step ? 'text-ink' : 'text-muted'}`}>
                {label}
              </span>
            </button>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className='mt-8'>
          <h1 className='text-4xl'>Scegli il servizio</h1>
          {CATEGORIES.map((category) => (
            <div key={category.id} className='mt-8'>
              <p className='eyebrow border-b border-line pb-3'>{category.label}</p>
              <ul className='divide-y divide-line'>
                {SERVICES.filter((item) => item.category === category.id).map((item) => {
                  const active = item.id === serviceId
                  return (
                    <li key={item.id}>
                      <button
                        type='button'
                        onClick={() => {
                          setServiceId(item.id)
                          setStart(null)
                        }}
                        className='flex w-full items-start gap-4 py-5 text-left'
                        aria-pressed={active}
                      >
                        <span className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${active ? 'border-ink bg-ink' : 'border-line bg-white'}`}>
                          {active && <span className='h-2 w-2 rounded-full bg-gold-soft' />}
                        </span>
                        <span className='flex-1'>
                          <span className='block font-display text-2xl leading-tight'>{item.name}</span>
                          <span className='mt-1 block text-sm text-muted'>{item.description}</span>
                        </span>
                        <span className='shrink-0 text-right'>
                          <span className='block font-display text-xl'>{priceLabel(item.priceCents)}</span>
                          <span className='block text-xs text-muted'>{durationLabel(item.minutes)}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </section>
      )}

      {step === 1 && service && ready && (
        <section className='mt-8'>
          <h1 className='text-4xl'>Scegli giorno e ora</h1>
          <p className='mt-2 text-sm text-muted'>{service.name} · {durationLabel(service.minutes)}</p>
          <MonthCalendar
            minutes={service.minutes}
            booked={appointments}
            selected={date}
            onSelect={(key) => {
              setDate(key)
              setStart(null)
            }}
          />
          {date && (
            <Slots
              date={date}
              slots={freeSlots(date, service.minutes, appointments)}
              selected={start}
              onSelect={setStart}
            />
          )}
        </section>
      )}

      {step === 2 && (
        <section className='mt-8 space-y-6'>
          <h1 className='text-4xl'>I tuoi dati</h1>
          {user ? (
            <div className='card !p-4'>
              <p className='eyebrow'>Prenoti come</p>
              <p className='mt-1 font-display text-2xl'>{user.firstName} {user.lastName}</p>
              <p className='text-sm text-muted'>{user.phone} · {user.email}</p>
            </div>
          ) : (
            <div className='space-y-4'>
              <p className='text-sm text-muted'>
                La prima volta creiamo il tuo account: la prossima volta prenoti in due tocchi.{' '}
                <Link href='/anteprima/account?next=prenota' className='font-medium text-ink underline'>Hai già un account?</Link>
              </p>
              <div className='grid grid-cols-2 gap-3'>
                <Field label='Nome' value={form.firstName} onChange={(v) => setForm({ ...form, firstName: v })} autoComplete='given-name' />
                <Field label='Cognome' value={form.lastName} onChange={(v) => setForm({ ...form, lastName: v })} autoComplete='family-name' />
              </div>
              <Field label='Telefono' type='tel' value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} autoComplete='tel' />
              <Field label='Email' type='email' value={form.email} onChange={(v) => setForm({ ...form, email: v })} autoComplete='email' />
            </div>
          )}
          <div>
            <label className='field-label' htmlFor='note'>Note (facoltative)</label>
            <textarea
              id='note'
              className='field-textarea min-h-24'
              maxLength={500}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder='Es. capelli lunghi, allergie, richieste particolari'
            />
          </div>
        </section>
      )}

      {step === 3 && service && start !== null && (
        <section className='mt-8 space-y-6'>
          <h1 className='text-4xl'>Controlla e conferma</h1>
          <div className='card divide-y divide-line !p-0'>
            <Row label='Servizio' value={service.name} />
            <Row label='Quando' value={`${dayLabel(date)}, ${timeLabel(start)}`} />
            <Row label='Durata' value={durationLabel(service.minutes)} />
            <Row label='Prezzo' value={priceLabel(service.priceCents)} strong />
            {user && <Row label='Cliente' value={`${user.firstName} ${user.lastName}`} />}
            {notes && <Row label='Note' value={notes} />}
          </div>
          <p className='text-xs leading-relaxed text-muted'>
            La richiesta va in attesa: il salone la conferma e ricevi una email. Puoi annullare gratis fino a 24 ore prima.
          </p>
        </section>
      )}

      {error && <p className='mt-4 text-sm text-danger' role='alert'>{error}</p>}

      <div
        className='fixed inset-x-0 z-30 border-t border-line bg-white/95 backdrop-blur'
        style={{ bottom: 'calc(env(safe-area-inset-bottom) + 3.9rem)' }}
      >
        <div className='mx-auto flex max-w-xl items-center justify-between gap-3 px-5 py-3'>
          <div className='min-w-0 text-sm'>
            {service ? (
              <>
                <p className='truncate font-medium'>{service.name}</p>
                <p className='truncate text-xs capitalize text-muted'>
                  {date && start !== null ? `${dayLabel(date, 'short')} · ${timeLabel(start)}` : priceLabel(service.priceCents)}
                </p>
              </>
            ) : (
              <p className='text-muted'>Nessun servizio scelto</p>
            )}
          </div>
          <button type='button' className='btn-primary shrink-0 !px-6' disabled={!canContinue} onClick={next}>
            {step === 3 ? 'Invia richiesta' : 'Continua'}
          </button>
        </div>
      </div>
    </div>
  )
}

function MonthCalendar({
  minutes,
  booked,
  selected,
  onSelect,
}: {
  minutes: number
  booked: DemoAppointment[]
  selected: string
  onSelect: (key: string) => void
}) {
  const today = todayKey()
  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1)
    const offset = (first.getDay() + 6) % 7
    const length = new Date(cursor.year, cursor.month + 1, 0).getDate()
    return [
      ...Array.from({ length: offset }, () => null),
      ...Array.from({ length }, (_, index) => toKey(cursor.year, cursor.month, index + 1)),
    ]
  }, [cursor])

  const now = new Date()
  const isCurrentMonth = cursor.year === now.getFullYear() && cursor.month === now.getMonth()
  const limit = new Date(now.getFullYear(), now.getMonth() + 2, 1)
  const isLastMonth = new Date(cursor.year, cursor.month + 1, 1) >= limit

  function move(delta: number) {
    const date = new Date(cursor.year, cursor.month + delta, 1)
    setCursor({ year: date.getFullYear(), month: date.getMonth() })
  }

  const title = new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric' }).format(new Date(cursor.year, cursor.month, 1))

  return (
    <div className='card mt-6 !p-4'>
      <div className='flex items-center justify-between'>
        <button type='button' className='btn-ghost !h-10 !w-10 !p-0' onClick={() => move(-1)} disabled={isCurrentMonth} aria-label='Mese precedente'>
          &larr;
        </button>
        <p className='font-display text-2xl capitalize'>{title}</p>
        <button type='button' className='btn-ghost !h-10 !w-10 !p-0' onClick={() => move(1)} disabled={isLastMonth} aria-label='Mese successivo'>
          &rarr;
        </button>
      </div>
      <div className='mt-4 grid grid-cols-7 gap-1 text-center'>
        {WEEKDAYS.map((day) => (
          <span key={day} className='pb-2 text-[0.68rem] uppercase tracking-[0.1em] text-muted'>{day}</span>
        ))}
        {cells.map((key, index) => {
          if (!key) return <span key={`vuoto-${index}`} />
          const free = key >= today ? freeSlots(key, minutes, booked).length : 0
          const active = key === selected
          return (
            <button
              key={key}
              type='button'
              disabled={free === 0}
              onClick={() => onSelect(key)}
              className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm transition ${
                active
                  ? 'bg-ink font-semibold text-gold-soft'
                  : free
                    ? 'font-semibold text-ink hover:bg-gold-soft/40'
                    : 'text-line'
              }`}
              aria-pressed={active}
              aria-label={`${dayLabel(key)}${free ? `, ${free} orari liberi` : ', nessun orario'}`}
            >
              {Number(key.slice(8))}
              {free > 0 && !active && <span className='absolute bottom-1 h-1 w-1 rounded-full bg-gold' />}
              {key === today && !active && <span className='absolute inset-0 rounded-full border border-line' />}
            </button>
          )
        })}
      </div>
      <p className='mt-3 text-center text-xs text-muted'>
        {selected ? <span className='capitalize'>{dayLabel(selected)}</span> : 'Scegli un giorno: il punto oro indica orari liberi'}
      </p>
    </div>
  )
}

function Slots({
  date,
  slots,
  selected,
  onSelect,
}: {
  date: string
  slots: number[]
  selected: number | null
  onSelect: (value: number) => void
}) {
  const groups = [
    { label: 'Mattina', items: slots.filter((value) => value < 13 * 60) },
    { label: 'Pomeriggio', items: slots.filter((value) => value >= 13 * 60) },
  ].filter((group) => group.items.length)

  if (!slots.length) {
    return <p className='mt-6 rounded-lg border border-line bg-white px-4 py-3 text-sm text-muted'>Nessun orario libero il {dayLabel(date)}.</p>
  }

  return (
    <div className='mt-6 space-y-5'>
      {groups.map((group) => (
        <div key={group.label}>
          <p className='field-label'>{group.label}</p>
          <div className='grid grid-cols-4 gap-2'>
            {group.items.map((value) => (
              <button
                key={value}
                type='button'
                onClick={() => onSelect(value)}
                className={`rounded-lg border py-3 text-sm transition ${
                  selected === value ? 'border-gold bg-gold-soft font-semibold text-ink' : 'border-line bg-white'
                }`}
                aria-pressed={selected === value}
              >
                {timeLabel(value)}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  autoComplete,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  autoComplete?: string
}) {
  const id = `campo-${label.toLowerCase()}`
  return (
    <div>
      <label className='field-label' htmlFor={id}>{label}</label>
      <input id={id} type={type} className='field-input' value={value} autoComplete={autoComplete} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className='flex items-baseline justify-between gap-4 px-4 py-3'>
      <span className='text-xs uppercase tracking-[0.12em] text-muted'>{label}</span>
      <span className={`text-right first-letter:uppercase ${strong ? 'font-display text-2xl' : 'text-sm font-medium'}`}>{value}</span>
    </div>
  )
}

function icsFor(appointment: DemoAppointment): string {
  const service = serviceById(appointment.serviceId)!
  const [y, m, d] = appointment.date.split('-')
  const stamp = (minutes: number) => `${y}${m}${d}T${timeLabel(minutes).replace(':', '')}00`
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Angelo Parrucchiere//Anteprima//IT',
    'BEGIN:VEVENT',
    `UID:${appointment.id}@angeloparruchiere.it`,
    `DTSTART;TZID=Europe/Rome:${stamp(appointment.startMinutes)}`,
    `DTEND;TZID=Europe/Rome:${stamp(appointment.startMinutes + service.minutes)}`,
    `SUMMARY:${service.name} - Angelo Parrucchiere`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`
}

function Success({ appointment }: { appointment: DemoAppointment }) {
  const service = serviceById(appointment.serviceId)!
  return (
    <div className='px-5 pt-10 text-center'>
      <span className='mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold bg-ink font-display text-3xl text-gold-soft'>
        &#10003;
      </span>
      <p className='eyebrow mt-6'>Richiesta inviata</p>
      <h1 className='mt-2 text-4xl'>Ci vediamo presto.</h1>
      <p className='mx-auto mt-3 max-w-xs text-sm text-muted'>
        Il salone conferma la richiesta e ti arriva una email. Intanto la trovi nella tua agenda.
      </p>
      <div className='card mt-8 text-left !p-4'>
        <p className='font-display text-2xl'>{service.name}</p>
        <p className='text-sm capitalize text-muted'>{dayLabel(appointment.date)} · {timeLabel(appointment.startMinutes)}</p>
        <p className='mt-1 text-sm text-muted'>{durationLabel(service.minutes)} · {priceLabel(service.priceCents)}</p>
      </div>
      <div className='mt-6 flex flex-col gap-3'>
        <a href={icsFor(appointment)} download='appuntamento.ics' className='btn-secondary'>Aggiungi al calendario</a>
        <Link href='/anteprima/appuntamenti' className='btn-primary'>Le mie prenotazioni</Link>
      </div>
    </div>
  )
}
