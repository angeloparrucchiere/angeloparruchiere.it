'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'

type Appointment = {
  id: string
  start: string
  end: string
  staff: string
  service: string
  client: string
  status: 'confermato' | 'richiesto' | 'completato' | 'annullato'
  priceCents: number
}

const START_HOUR = 8
const END_HOUR = 20
const SLOT_MINUTES = 15

const DEMO: Appointment[] = [
  { id: '1', start: '09:00', end: '10:15', staff: 'Angelo', service: 'Taglio e piega', client: 'Luca Bianchi', status: 'confermato', priceCents: 5000 },
  { id: '4', start: '14:00', end: '15:30', staff: 'Angelo', service: 'Permanente', client: 'Elena Neri', status: 'richiesto', priceCents: 9000 },
]

export default function AgendaHomePage() {
  const router = useRouter()

  const stats = useMemo(() => {
    const totalApps = DEMO.filter(a => a.status !== 'annullato').length
    const totalEarnings = DEMO.filter(a => a.status !== 'annullato').reduce((s, a) => s + a.priceCents, 0)
    const pending = DEMO.filter(a => a.status === 'richiesto').length
    return { totalApps, totalEarnings, pending }
  }, [])

  return (
    <div className='min-h-screen bg-[#0f172a] text-slate-100'>
      <div className='max-w-4xl mx-auto px-6 py-10'>
        <header className='mb-10'>
          <h1 className='text-3xl font-medium text-gold-soft mb-2'>ANGELO PARRUCCHIERE</h1>
          <p className='text-slate-400'>Dashboard personale - Agenda e statistiche</p>
        </header>

        <div className='grid gap-6 md:grid-cols-3 mb-10'>
          <div className='bg-slate-800 rounded-xl p-6 border border-slate-700'>
            <p className='text-sm text-slate-400 mb-1'>Appuntamenti totali</p>
            <p className='text-3xl font-semibold text-slate-100'>{stats.totalApps}</p>
            <p className='text-xs text-amber-400 mt-1'>{stats.pending} in attesa</p>
          </div>
          <div className='bg-slate-800 rounded-xl p-6 border border-slate-700'>
            <p className='text-sm text-slate-400 mb-1'>Fatturato oggi</p>
            <p className='text-3xl font-semibold text-emerald-400'>{new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(stats.totalEarnings / 100)}</p>
            <p className='text-xs text-slate-500 mt-1'>Solo appuntamenti confermati</p>
          </div>
          <div className='bg-slate-800 rounded-xl p-6 border border-slate-700'>
            <p className='text-sm text-slate-400 mb-1'>Operatore</p>
            <p className='text-3xl font-semibold text-gold-soft'>Angelo</p>
            <button
              onClick={() => router.push('/agenda/calendario')}
              className='mt-3 w-full rounded-lg bg-gold-soft text-slate-900 py-2 text-sm font-medium hover:bg-amber-400 transition'
            >
              Apri calendario
            </button>
          </div>
        </div>

        <div className='bg-slate-800 rounded-xl p-6 border border-slate-700'>
          <h2 className='text-lg font-medium text-slate-200 mb-4'>Prossimi appuntamenti</h2>
          <div className='space-y-3'>
            {DEMO.filter(a => a.status !== 'annullato').map(app => (
              <div key={app.id} className='flex items-center justify-between border border-slate-700 rounded-lg p-4'>
                <div>
                  <p className='text-xs text-slate-500'>{app.start} - {app.end}</p>
                  <p className='text-base text-slate-100 font-medium'>{app.client} · {app.service}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs ${app.status === 'confermato' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  {app.status === 'confermato' ? 'Confermato' : 'In attesa'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}