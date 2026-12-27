import { PrenotazioniView, dateFromSearch } from '@/components/agenda/prenotazioni-view'
import { demoAppointments, demoDay } from '@/lib/gestionale-demo'
import { todayKey } from '@/lib/time-zone'

export const dynamic = 'force-dynamic'

type Search = Promise<{ data?: string }>

export default async function ProvaPrenotazioni({ searchParams }: { searchParams: Search }) {
  const today = todayKey()
  const date = dateFromSearch((await searchParams).data, today)
  const pending = demoAppointments(today).filter((row) => row.status === 'richiesto')
  return <PrenotazioniView pending={pending} agenda={demoDay(today, date)} date={date} failed={false} />
}
