// Formattazione condivisa dall'area privata (server e browser).
import type { StaffAppointmentRow } from '@/lib/db/staff'

export type AgendaRow = StaffAppointmentRow

export const STATUS_TEXT: Record<string, string> = {
  richiesto: 'Da confermare',
  confermato: 'Confermato',
  completato: 'Completato',
  annullato: 'Annullato',
  rifiutato: 'Rifiutato',
}

export const STATUS_COLOR: Record<string, string> = {
  richiesto: '#a8852f',
  confermato: '#2f6b4f',
  completato: '#635f57',
  annullato: '#a03333',
  rifiutato: '#a03333',
}

const timeFormat = new Intl.DateTimeFormat('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' })
const dayFormat = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Rome' })

export function timeRange(row: Pick<AgendaRow, 'starts_at' | 'ends_at'>): string {
  return `${timeFormat.format(new Date(row.starts_at))} – ${timeFormat.format(new Date(row.ends_at))}`
}

export function dayText(iso: string): string {
  return dayFormat.format(new Date(iso))
}

export function euro(cents: number): string {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(cents / 100)
}
