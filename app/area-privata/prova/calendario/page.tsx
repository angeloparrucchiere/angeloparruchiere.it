import { AgendaCalendario } from '@/components/agenda/agenda-calendario'
import { demoAppointments } from '@/lib/gestionale-demo'
import { todayKey } from '@/lib/time-zone'

export const dynamic = 'force-dynamic'

export default function ProvaCalendario() {
  return <AgendaCalendario rows={demoAppointments(todayKey())} />
}
