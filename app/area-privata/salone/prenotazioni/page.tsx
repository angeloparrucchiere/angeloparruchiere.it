import type { Metadata } from 'next'
import { PendingList, TodayList } from '@/components/agenda/today-lists'
import { getAgenda, getPendingRequests } from '@/lib/db/staff'
import { addDaysToKey, todayKey } from '@/lib/time-zone'

export const metadata: Metadata = { title: 'Prenotazioni' }
export const dynamic = 'force-dynamic'

type Search = Promise<{ data?: string }>

const dayFormat = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

/** Elenco per giorno: richieste in attesa e appuntamenti del giorno scelto. */
export default async function SalonePrenotazioniPage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams
  const date = params.data && /^\d{4}-\d{2}-\d{2}$/.test(params.data) ? params.data : todayKey()

  let failed = false
  const [pending, agenda] = await Promise.all([
    getPendingRequests().catch(() => {
      failed = true
      return []
    }),
    getAgenda(date).catch(() => {
      failed = true
      return []
    }),
  ])

  return (
    <div className='space-y-8 px-4 py-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <p className='eyebrow !text-gold-soft first-letter:uppercase'>{dayFormat.format(new Date(`${date}T12:00:00Z`))}</p>
          <h1 className='mt-2 text-4xl'>Prenotazioni.</h1>
        </div>
        <form className='flex items-center gap-2' method='get'>
          <a href={`?data=${addDaysToKey(date, -1)}`} className='rounded-full border border-paper/20 px-3 py-2 text-sm' aria-label='Giorno prima'>&larr;</a>
          <input
            type='date'
            name='data'
            defaultValue={date}
            aria-label='Giorno'
            className='rounded-full border border-paper/20 bg-ink px-3 py-2 text-sm text-paper [color-scheme:dark]'
          />
          <button type='submit' className='rounded-full border border-gold-soft/60 px-3 py-2 text-xs uppercase tracking-[0.14em] text-gold-soft'>Vai</button>
          <a href={`?data=${addDaysToKey(date, 1)}`} className='rounded-full border border-paper/20 px-3 py-2 text-sm' aria-label='Giorno dopo'>&rarr;</a>
        </form>
      </div>

      {failed && (
        <p className='rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-paper' role='alert'>
          Non riesco a leggere il database. Controlla che il progetto Supabase sia attivo e che le chiavi siano su Vercel.
        </p>
      )}

      <section className='space-y-3'>
        <div className='flex items-baseline justify-between'>
          <h2 className='text-2xl'>Da confermare</h2>
          <span className='text-xs text-paper/50'>{pending.length}</span>
        </div>
        <PendingList rows={pending} />
      </section>

      <section className='space-y-3'>
        <div className='flex items-baseline justify-between'>
          <h2 className='text-2xl'>Appuntamenti del giorno</h2>
          <span className='text-xs text-paper/50'>{agenda.length}</span>
        </div>
        <TodayList rows={agenda} />
      </section>
    </div>
  )
}
