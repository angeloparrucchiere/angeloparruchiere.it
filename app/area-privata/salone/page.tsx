import Link from 'next/link'
import { TodayList, PendingList } from '@/components/agenda/today-lists'
import { euro } from '@/lib/agenda-format'
import { getAgenda, getPendingRequests } from '@/lib/db/staff'
import { todayKey } from '@/lib/time-zone'

export const dynamic = 'force-dynamic'

const todayFormat = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Rome' })

export default async function AgendaHomePage() {
  const today = todayKey()
  let failed = false
  const [agenda, pending] = await Promise.all([
    getAgenda(today).catch(() => {
      failed = true
      return []
    }),
    getPendingRequests().catch(() => {
      failed = true
      return []
    }),
  ])

  const active = agenda.filter((row) => row.status !== 'annullato' && row.status !== 'rifiutato')
  const earned = active
    .filter((row) => row.status === 'confermato' || row.status === 'completato')
    .reduce((sum, row) => sum + row.service_price_cents, 0)

  return (
    <div className='space-y-8 px-4 py-6'>
      <div>
        <p className='eyebrow !text-gold-soft first-letter:uppercase'>{todayFormat.format(new Date())}</p>
        <h1 className='mt-2 text-4xl'>La tua giornata.</h1>
      </div>

      {failed && (
        <p className='rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-paper' role='alert'>
          Non riesco a leggere il database. Controlla che il progetto Supabase sia attivo e che le chiavi siano su Vercel.
        </p>
      )}

      <div className='grid grid-cols-3 gap-2'>
        <Stat label='Oggi' value={String(active.length)} />
        <Stat label='Da confermare' value={String(pending.length)} highlight={pending.length > 0} />
        <Stat label='Incasso' value={euro(earned)} />
      </div>

      <section className='space-y-3'>
        <div className='flex items-baseline justify-between'>
          <h2 className='text-2xl'>Richieste da confermare</h2>
          <span className='text-xs text-paper/50'>{pending.length}</span>
        </div>
        <PendingList rows={pending} />
      </section>

      <section className='space-y-3'>
        <div className='flex items-baseline justify-between'>
          <h2 className='text-2xl'>Appuntamenti di oggi</h2>
          <Link href='/area-privata/salone/calendario' className='text-xs uppercase tracking-[0.14em] text-gold-soft'>Calendario &rarr;</Link>
        </div>
        <TodayList rows={agenda} />
      </section>
    </div>
  )
}

function Stat({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-3 ${highlight ? 'border-gold bg-gold/10' : 'border-paper/10 bg-paper/5'}`}>
      <p className='text-[0.62rem] uppercase tracking-[0.14em] text-paper/60'>{label}</p>
      <p className='mt-1 font-display text-2xl'>{value}</p>
    </div>
  )
}
