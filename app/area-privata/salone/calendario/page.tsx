import { AgendaCalendario } from '@/components/agenda/agenda-calendario'
import { getAppointmentsBetween } from '@/lib/db/staff'
import { addDaysToKey, todayKey } from '@/lib/time-zone'

export const dynamic = 'force-dynamic'

export default async function AgendaCalendarioPage() {
  const today = todayKey()
  let failed = false
  // Un mese indietro e tre avanti: basta per il lavoro di tutti i giorni.
  const rows = await getAppointmentsBetween(addDaysToKey(today, -31), addDaysToKey(today, 92)).catch(() => {
    failed = true
    return []
  })

  return (
    <>
      {failed && (
        <p className='mx-4 mt-4 rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm' role='alert'>
          Non riesco a leggere il database: il calendario è vuoto finché Supabase non è collegato.
        </p>
      )}
      <AgendaCalendario rows={rows} />
    </>
  )
}
