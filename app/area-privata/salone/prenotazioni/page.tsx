import type { Metadata } from 'next'
import { PrenotazioniView, dateFromSearch } from '@/components/agenda/prenotazioni-view'
import { getAgenda, getPendingRequests } from '@/lib/db/staff'
import { todayKey } from '@/lib/time-zone'

export const metadata: Metadata = { title: 'Prenotazioni' }
export const dynamic = 'force-dynamic'

type Search = Promise<{ data?: string }>

export default async function SalonePrenotazioniPage({ searchParams }: { searchParams: Search }) {
  const date = dateFromSearch((await searchParams).data, todayKey())
  let failed = false
  const onError = () => {
    failed = true
    return []
  }
  const [pending, agenda] = await Promise.all([getPendingRequests().catch(onError), getAgenda(date).catch(onError)])
  return <PrenotazioniView pending={pending} agenda={agenda} date={date} failed={failed} />
}
