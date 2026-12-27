import { OggiView } from '@/components/agenda/oggi-view'
import { getAgenda, getPendingRequests } from '@/lib/db/staff'
import { todayKey } from '@/lib/time-zone'

export const dynamic = 'force-dynamic'

export default async function AgendaHomePage() {
  let failed = false
  const onError = () => {
    failed = true
    return []
  }
  const [agenda, pending] = await Promise.all([getAgenda(todayKey()).catch(onError), getPendingRequests().catch(onError)])
  return <OggiView agenda={agenda} pending={pending} failed={failed} base='/area-privata/salone' />
}
