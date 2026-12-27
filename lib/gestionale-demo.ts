// Dati finti per l'anteprima del gestionale (/area-privata/prova): nessun cliente reale.
import type { AgendaRow } from '@/lib/agenda-format'
import type { Product, StockMovement } from '@/lib/magazzino'
import { addDaysToKey, todayKey, zonedTimeToUtc } from '@/lib/time-zone'

const PEOPLE = [
  ['Mario Rossi', '333 123 4567'],
  ['Giulia Bianchi', '347 555 0101'],
  ['Luca Verdi', '320 444 8899'],
  ['Sara Neri', '339 222 7788'],
  ['Paolo Gallo', '366 101 2020'],
] as const

const SERVICES = [
  ['Taglio uomo', 2500, 30],
  ['Taglio e barba', 3800, 60],
  ['Colore radice', 4500, 90],
  ['Piega', 2000, 30],
  ['Barba modellata', 2000, 30],
] as const

function row(id: string, day: string, startMinutes: number, s: number, p: number, status: AgendaRow['status'], notes = ''): AgendaRow {
  const [serviceName, price, duration] = SERVICES[s]
  const [customer, phone] = PEOPLE[p]
  return {
    id,
    staff_id: 'demo-staff',
    status,
    starts_at: zonedTimeToUtc(day, startMinutes).toISOString(),
    ends_at: zonedTimeToUtc(day, startMinutes + duration).toISOString(),
    service_name: serviceName,
    service_price_cents: price,
    notes,
    staff_note: '',
    customer_name: customer,
    customer_email: `${customer.split(' ')[0].toLowerCase()}@esempio.it`,
    customer_phone: phone,
    staff_name: 'Titolare',
  }
}

export function demoAppointments(today: string): AgendaRow[] {
  const d = (offset: number) => addDaysToKey(today, offset)
  return [
    row('d1', d(0), 9 * 60, 1, 0, 'completato'),
    row('d2', d(0), 10 * 60 + 30, 0, 2, 'confermato'),
    row('d3', d(0), 11 * 60 + 30, 0, 4, 'richiesto', 'Corti ai lati'),
    row('d4', d(0), 15 * 60, 2, 1, 'confermato'),
    row('d5', d(0), 17 * 60, 3, 3, 'annullato'),
    row('d6', d(1), 9 * 60 + 30, 4, 2, 'confermato'),
    row('d7', d(1), 15 * 60, 2, 3, 'richiesto'),
    row('d8', d(2), 10 * 60, 1, 4, 'confermato'),
    row('d9', d(3), 16 * 60, 3, 1, 'richiesto'),
    row('d10', d(-1), 11 * 60, 0, 0, 'completato'),
  ]
}

const base = { supplier: 'Fornitore di prova', barcode: null, notes: '', is_active: true }

export const DEMO_PRODUCTS: Product[] = [
  { ...base, id: 'p1', name: 'Colore permanente 6.0', brand: 'Prova Color', category: 'colore', kind: 'salone', unit: 'g', stock: 240, reorder_level: 300, cost_cents: 900, price_cents: null },
  { ...base, id: 'p2', name: 'Ossigeno 20 vol', brand: 'Prova Color', category: 'colore', kind: 'salone', unit: 'ml', stock: 2790, reorder_level: 1000, cost_cents: 700, price_cents: null },
  { ...base, id: 'p3', name: 'Shampoo professionale 1 L', brand: 'Prova Care', category: 'lavaggio', kind: 'salone', unit: 'ml', stock: 3700, reorder_level: 1000, cost_cents: 1200, price_cents: null },
  { ...base, id: 'p4', name: 'Olio da barba 30 ml', brand: 'Prova Barber', category: 'barba', kind: 'vendita', unit: 'pz', stock: 6, reorder_level: 3, cost_cents: 800, price_cents: 1800 },
  { ...base, id: 'p5', name: 'Cera opaca 100 ml', brand: 'Prova Barber', category: 'styling', kind: 'vendita', unit: 'pz', stock: 2, reorder_level: 4, cost_cents: 700, price_cents: 1600 },
]

export function demoMovements(): StockMovement[] {
  const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString()
  return [
    { id: 'm1', product_id: 'p1', product_name: 'Colore permanente 6.0', unit: 'g', kind: 'consumo', quantity: -60, note: 'Colore radice', created_at: at(2) },
    { id: 'm2', product_id: 'p5', product_name: 'Cera opaca 100 ml', unit: 'pz', kind: 'vendita', quantity: -1, note: '', created_at: at(5) },
    { id: 'm3', product_id: 'p4', product_name: 'Olio da barba 30 ml', unit: 'pz', kind: 'carico', quantity: 6, note: 'Ordine fornitore', created_at: at(30) },
  ]
}

/** Appuntamenti finti di un giorno (data nel fuso di Roma). */
export function demoDay(today: string, date: string): AgendaRow[] {
  return demoAppointments(today).filter((row) => todayKey(new Date(row.starts_at)) === date)
}
