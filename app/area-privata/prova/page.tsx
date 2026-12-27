import { OggiView } from '@/components/agenda/oggi-view'
import { demoAppointments, demoDay } from '@/lib/gestionale-demo'
import { todayKey } from '@/lib/time-zone'

export const dynamic = 'force-dynamic'

export default function ProvaOggi() {
  const today = todayKey()
  const pending = demoAppointments(today).filter((row) => row.status === 'richiesto')
  return <OggiView agenda={demoDay(today, today)} pending={pending} failed={false} base='/area-privata/prova' />
}
