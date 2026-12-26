'use client'

import { useState, useMemo } from 'react'

type Appointment = {
  id: string
  start: string
  end: string
  service: string
  client: string
  status: 'confermato' | 'richiesto' | 'completato' | 'annullato'
  priceCents: number
}

const START_HOUR = 8
const END_HOUR = 20
const SLOT_MINUTES = 15

const DEMO: Appointment[] = [
  { id: '1', start: '09:00', end: '10:15', service: 'Taglio e piega', client: 'Luca Bianchi', status: 'confermato', priceCents: 5000 },
  { id: '4', start: '14:00', end: '15:30', service: 'Permanente', client: 'Elena Neri', status: 'richiesto', priceCents: 9000 },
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

export function AgendaCalendario() {
  const [selectedDay, setSelectedDay] = useState<string>('Lunedì')
  const [query, setQuery] = useState('')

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
      return matchesQuery
    })
  }, [query])

  const stat = useMemo(() => {
    const totalMinutes = DEMO.reduce((sum, a) => sum + (timeToMinutes(a.end) - timeToMinutes(a.start)), 0)
    const hours = Math.floor(totalMinutes / 60)
    const mins = totalMinutes % 60
    const totalEarnings = DEMO.reduce((sum, a) => sum + a.priceCents, 0)
    const clients = new Set(DEMO.map(a => a.client)).size
    return { hours, mins, totalEarnings, clients }
  }, [])

  return (
    <div className='min-h-screen bg-[#0f172a] text-slate-100 font-sans'>
      <aside className='fixed inset-y-0 left-0 w-14 bg-slate-900/80 backdrop-blur border-r border-slate-700 flex flex-col items-center py-4'>
        <div className='w-6 h-6 rounded-full bg-gradient-to-tr from-gold-soft to-amber-500' />
      </aside>

      <div className='ml-14'>
        <header className='sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-700 px-6 py-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-6'>
              <h1 className='text-xl font-medium text-slate-50'>Agenda Angelo</h1>
              <div className='flex gap-2'>
                {['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì'].map((day) => (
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
              <a href='/agenda/home' className='text-sm text-slate-400 hover:text-gold-soft'>Torna alla home</a>
            </div>
          </div>
        </header>

        <div className='overflow-hidden'>
          <div className='flex border-b border-slate-700 bg-slate-900/50'>
            <div className='w-20 border-r border-slate-700 p-2'>
              <p className='text-xs text-slate-400 font-medium text-center'>Ora</p>
            </div>
            <div className='flex-1 border-r border-slate-700 p-3'>
              <p className='text-sm font-medium text-center text-slate-200'>Angelo</p>
            </div>
          </div>

          <div className='flex'>
            <div className='w-20 border-r border-slate-700'>
              {allSlots.map((time) => (
                <div key={time} className='h-[56px] border-b border-slate-800 flex items-center justify-center text-xs text-slate-500 font-mono'>
                  {time}
                </div>
              ))}
            </div>

            <div className='flex-1'>
              {allSlots.map((slotTime) => {
                const appt = filtered.find((a) => a.start === slotTime)
                return (
                  <div key={slotTime} className='relative h-[56px] border-b border-slate-800 hover:bg-slate-800/50 transition-colors'>
                    {appt ? (
                      <div
                        className='absolute inset-1 rounded-lg border p-2 transition-all hover:scale-[1.01] hover:shadow-lg'
                        style={{
                          backgroundColor: appt.status === 'confermato' ? '#10b98110' : '#f59e0b10',
                          borderColor: appt.status === 'confermato' ? '#10b981' : '#f59e0b',
                        }}
                      >
                        <div className='flex justify-between items-start'>
                          <span className='text-xs font-semibold' style={{ color: appt.status === 'confermato' ? '#34d399' : '#fbbf24' }}>
                            {appt.start} - {appt.end}
                          </span>
                        </div>
                        <p className='text-sm font-medium mt-0.5 text-slate-100'>{appt.service}</p>
                        <p className='text-xs text-slate-300 mt-0.5 truncate'>{appt.client}</p>
                        <div className='mt-1 flex items-center justify-between'>
                          <span className='text-[0.65rem] text-slate-400'>{(timeToMinutes(appt.end) - timeToMinutes(appt.start))/60}h</span>
                          <div className='flex gap-1.5'>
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
          </div>
        </div>

        <div className='border-t border-slate-700 bg-slate-900/50 px-6 py-6 mt-6'>
          <div className='grid grid-cols-4 gap-6'>
            <div className='bg-slate-800 rounded-lg p-4 border border-slate-700'>
              <p className='text-xs text-slate-400 mb-1'>Ore lavorative</p>
              <p className='text-xl font-medium text-slate-100'>{stat.hours}h {stat.mins}</p>
            </div>
            <div className='bg-slate-800 rounded-lg p-4 border border-slate-700'>
              <p className='text-xs text-slate-400 mb-1'>Clienti oggi</p>
              <p className='text-xl font-medium text-slate-100'>{stat.clients}</p>
            </div>
            <div className='bg-slate-800 rounded-lg p-4 border border-slate-700'>
              <p className='text-xs text-slate-400 mb-1'>Fatturato</p>
              <p className='text-xl font-medium text-emerald-400'>{new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(stat.totalEarnings / 100)}</p>
            </div>
          </div>
        </div>

        <div className='px-6 py-4 text-xs text-slate-500 border-t border-slate-800'>
          Per aggiungere altri operatori, si può estendere in futuro la struttura. Oggi è solo Angelo con la sua home e calendario.
        </div>
      </div>
    </div>
  )
}