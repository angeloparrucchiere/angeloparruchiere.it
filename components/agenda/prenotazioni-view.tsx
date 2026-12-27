import { PendingList, TodayList } from '@/components/agenda/today-lists'
import { DbError } from '@/components/agenda/oggi-view'
import type { AgendaRow } from '@/lib/agenda-format'
import { addDaysToKey } from '@/lib/time-zone'

const dayFormat = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })

type Props = { pending: AgendaRow[]; agenda: AgendaRow[]; date: string; failed: boolean }

/** Elenco per giorno: richieste in attesa e appuntamenti del giorno scelto. */
export function PrenotazioniView({ pending, agenda, date, failed }: Props) {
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

      {failed && <DbError />}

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

export function dateFromSearch(value: string | undefined, fallback: string): string {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback
}
