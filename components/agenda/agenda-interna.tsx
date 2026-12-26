'use client'

import { useState, useMemo } from 'react'

type Appointment = {
  id: string
  start: string
  end: string
  staff: string
  service: string
  client: string
  phone: string
  status: 'confermato' | 'richiesto' | 'completato' | 'annullato'
  notes: string
  priceCents: number // Prezzo in centesimi di euro, per le statistiche
}

const START_HOUR = 8
const END_HOUR = 20
const SLOT_MINUTES = 15

const STAFF = ['Angelo', 'Giulia', 'Marco']

// Prezzi base per servizi (per i dati demo)
const SERVICE_PRICES: Record<string, number> = {
  'Taglio e piega': 5000, // 50€
  'Colore completo': 8000, //80€
  'Barba': 2500, //25€
  'Permanente': 9000, //90€
  'Trattamento': 6000, //60€
  'Taglio uomo': 3500, //35€
}

const STATUS_LABEL: Record<Appointment['status'], string> = {
  confermato: 'Confermato',
  richiesto: 'Richiesto',
  completato: 'Completato',
  annullato: 'Annullato',
}

const STATUS_STYLE: Record<Appointment['status'], { bg: string; border: string; text: string }> = {
  confermato: { bg: '#10b98110', border: '#10b981', text: '#34d399' },
  richiesto: { bg: '#f59e0b10', border: '#f59e0b', text: '#fbbf24' },
  completato: { bg: '#06b6d410', border: '#06b6d4', text: '#67e8f9' },
  annullato: { bg: '#ef444410', border: '#ef4444', text: '#f87171' },
}

const DAYS = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica']

const DEMO: Appointment[] = [
  { id: '1', start: '09:00', end: '10:15', staff: 'Angelo', service: 'Taglio e piega', client: 'Luca Bianchi', phone: '333 123 4567', status: 'confermato', notes: 'Piega morbida', priceCents: 5000 },
  { id: '2', start: '10:30', end: '11:30', staff: 'Giulia', service: 'Colore completo', client: 'Marta Rossi', phone: '333 765 4321', status: 'confermato', notes: '', priceCents: 8000 },
  { id: '3', start: '11:45', end: '12:15', staff: 'Marco', service: 'Barba', client: 'Paolo Verdi', phone: '333 111 2222', status: 'confermato', notes: '', priceCents: 2500 },
  { id: '4', start: '14:00', end: '15:30', staff: 'Angelo', service: 'Permanente', client: 'Elena Neri', phone: '333 999 0000', status: 'richiesto', notes: 'Da confermare', priceCents: 9000 },
  { id: '5', start: '16:00', end: '16:45', staff: 'Giulia', service: 'Trattamento', client: 'Sara Blu', phone: '333 444 5555', status: 'completato', notes: '', priceCents: 6000 },
  { id: '6', start: '18:00', end: '19:00', staff: 'Marco', service: 'Taglio uomo', client: 'Francesco Giallo', phone: '333 888 7777', status: 'annullato', notes: 'Cliente ha disdetto', priceCents: 3500 },
]

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function minutesToTime(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function formatEuro(cents: number): string {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(cents / 100)
}

export function AgendaInterna() {
  const [selectedDay, setSelectedDay] = useState<string>('Lunedì')
  const [query, setQuery] = useState('')
  const [staffFilter, setStaffFilter] = useState('tutti')

  const allSlots = useMemo(() => {
    const slots: string[] = []
    let current = START_HOUR * 60
    const end = END_HOUR * 60
    while (current <= end) {
      slots.push(minutesToTime(current))
      current += SLOT_MINUTES
    }
    return slots
  }, [])

  const filtered = useMemo(() => {
    return DEMO.filter((appt) => {
      const matchesQuery = query.trim() === '' || appt.client.toLowerCase().includes(query.toLowerCase()) || appt.service.toLowerCase().includes(query.toLowerCase())
      const matchesStaff = staffFilter === 'tutti' || appt.staff === staffFilter
      return matchesQuery && matchesStaff
    })
  }, [query, staffFilter])

  // Statistiche per operatore
  const stats = useMemo(() => {
    const result = STAFF.map((staff) => {
      const staffApps = DEMO.filter(a => a.staff === staff && a.status !== 'annullato')
      const totalMinutes = staffApps.reduce((sum, a) => sum + (timeToMinutes(a.end) - timeToMinutes(a.start)), 0)
      const hours = Math.floor(totalMinutes / 60)
      const mins = totalMinutes % 60
      const totalEarnings = staffApps.reduce((sum, a) => sum + a.priceCents, 0)
      const clients = new Set(staffApps.map(a => a.client)).size
      return { staff, hours, mins, totalEarnings, clients }
    })
    return result
  }, [])

  // Migliore operatore per oggi
  const bestOperator = useMemo(() => {
    return stats.sort((a, b) => b.totalEarnings - a.totalEarnings)[0]
  }, [stats])

  return (
    <div className='min-h-screen bg-[#0f172a] text-slate-100 font-sans'>
      {/* Sidebar sinistra */}
      <aside className='fixed inset-y-0 left-0 w-14 bg-slate-900/80 backdrop-blur border-r border-slate-700 flex flex-col items-center py-4'>
        <div className='w-6 h-6 rounded-full bg-gradient-to-tr from-gold-soft to-amber-500' />
      </aside>

      {/* Contenuto principale */}
      <div className='ml-14'>
        {/* Barra superiore */}
        <header className='sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-700 px-6 py-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-6'>
              <h1 className='text-xl font-medium text-slate-50'>Agenda</h1>
              <div className='flex gap-2'>
                {DAYS.map((day) => (
                  <button
                    key={day}
                    type='button'
                    onClick={() => setSelectedDay(day)}
                    className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                      selectedDay === day
                        ? 'bg-gold-soft text-slate-900 font-medium shadow-lg shadow-amber-500/20'
                        : 'hover:bg-slate-800 text-slate-300'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
            <div className='flex items-center gap-3'>
              <input
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Cerca cliente o servizio...'
                className='rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-gold-soft focus:outline-none focus:ring-1 focus:ring-gold-soft'
              />
              <select
                value={staffFilter}
                onChange={(e) => setStaffFilter(e.target.value)}
                className='rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:border-gold-soft focus:outline-none'
              >
                <option value='tutti'>Tutto lo staff</option>
                {STAFF.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </header>

        {/* Agenda */}
        <div className='overflow-hidden'>
          <div className='flex border-b border-slate-700 bg-slate-900/50'>
            <div className='w-20 border-r border-slate-700 p-2'>
              <p className='text-xs text-slate-400 font-medium text-center'>Ora</p>
            </div>
            {STAFF.map((staff) => (
              <div key={staff} className='flex-1 border-r border-slate-700 p-3'>
                <p className='text-sm font-medium text-center text-slate-200'>{staff}</p>
              </div>
            ))}
          </div>

          <div className='flex'>
            <div className='w-20 border-r border-slate-700'>
              {allSlots.map((time) => (
                <div key={time} className='h-[56px] border-b border-slate-800 flex items-center justify-center text-xs text-slate-500 font-mono'>
                  {time}
                </div>
              ))}
            </div>

            <div className='flex flex-1'>
              {STAFF.map((staff) => (
                <div key={staff} className='flex-1 border-r border-slate-800'>
                  {allSlots.map((slotTime) => {
                    const appt = filtered.find((a) => a.staff === staff && a.start === slotTime)
                    return (
                      <div key={slotTime} className='relative h-[56px] border-b border-slate-800 hover:bg-slate-800/50 transition-colors'>
                        {appt ? (
                          <div
                            className='absolute inset-1 rounded-lg border p-2 transition-all hover:scale-[1.01] hover:shadow-lg'
                            style={{
                              backgroundColor: STATUS_STYLE[appt.status].bg,
                              borderColor: STATUS_STYLE[appt.status].border,
                            }}
                          >
                            <div className='flex justify-between items-start'>
                              <span className='text-xs font-semibold' style={{ color: STATUS_STYLE[appt.status].text }}>
                                {appt.start} - {appt.end}
                              </span>
                            </div>
                            <p className='text-sm font-medium mt-0.5 text-slate-100'>{appt.service}</p>
                            <p className='text-xs text-slate-300 mt-0.5 truncate'>{appt.client}</p>
                            {/* Ora lavorativa calcolata: stiamo mostrando subito la durata in piccolo */}
                            <div className='mt-1 flex items-center justify-between'>
                              <span className='text-[0.65rem] text-slate-400'>{(timeToMinutes(appt.end) - timeToMinutes(appt.start))/60}h</span>
                              <div className='flex gap-1'>
                                <button type='button' className='text-[0.6rem] px-2 py-0.5 rounded border border-slate-600 bg-slate-800 text-slate-300 hover:bg-slate-700 transition'>
                                  Modifica
                                </button>
                                <button type='button' className='text-[0.6rem] px-2 py-0.5 rounded border border-red-400/50 bg-transparent text-red-400 hover:bg-red-500/10 transition'>
                                  Annulla
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className='w-full h-full cursor-pointer' role='button' aria-label='Crea appuntamento' />
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sezione statistiche */}
        <div className='border-t border-slate-700 bg-slate-900/50 px-6 py-8 mt-6'>
          <h2 className='text-lg font-medium text-slate-100 mb-6'>Statistiche giornaliere (demo)</h2>
          <div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
            {stats.map((stat) => (
              <div key={stat.staff} className='bg-slate-800 rounded-xl p-5 border border-slate-700'>
                <div className='flex items-center justify-between mb-4'>
                  <h3 className='text-base font-medium text-slate-200'>{stat.staff}</h3>
                  <span className={`text-xs px-2 py-1 rounded ${stat === bestOperator ? 'bg-gold-soft/20 text-gold-soft' : 'bg-slate-700 text-slate-400'}`}>
                    {stat === bestOperator ? 'Migliore oggi' : ''}
                  </span>
                </div>
                <div className='space-y-2'>
                  <div className='flex justify-between text-sm'>
                    <span className='text-slate-400'>Ore lavorative:</span>
                    <span className='text-slate-100 font-medium'>{stat.hours}h {stat.mins}</span>
                  </div>
                  <div className='flex justify-between text-sm'>
                    <span className='text-slate-400'>Clienti oggi:</span>
                    <span className='text-slate-100 font-medium'>{stat.clients}</span>
                  </div>
                  <div className='flex justify-between text-base'>
                    <span className='text-slate-400'>Fatturato:</span>
                    <span className='text-emerald-400 font-semibold'>{formatEuro(stat.totalEarnings)}</span>
                  </div>
                </div>
                {/* Stima costi/tasse ipotetica */}
                <div className='mt-4 pt-4 border-t border-slate-700 text-xs text-slate-500'>
                  <p>Costi ipotetici (20% tasse + 15% spese): {formatEuro(Math.floor(stat.totalEarnings * 0.35))}</p>
                  <p className='mt-1'>Profitto ipotetico: {formatEuro(Math.floor(stat.totalEarnings * 0.65))}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className='px-6 py-4 text-xs text-slate-500 border-t border-slate-800'>
          I minuti di lavoro sono calcolati automaticamente dalla durata degli appuntamenti. Le statistiche sono in versione demo, basate sui dati di esempio.
        </div>
      </div>
    </div>
  )
}