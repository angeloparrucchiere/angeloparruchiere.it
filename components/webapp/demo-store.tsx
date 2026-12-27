'use client'

// Anteprima della parte clienti con dati di prova, salvati solo nel telefono
// (localStorage). Nessuna chiamata a Supabase: serve a vedere grafica e percorso.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type DemoService = {
  id: string
  name: string
  description: string
  category: 'taglio' | 'barba' | 'colore' | 'trattamento'
  priceCents: number
  minutes: number
}

export type DemoUser = { firstName: string; lastName: string; email: string; phone: string }

export type DemoAppointment = {
  id: string
  serviceId: string
  date: string
  startMinutes: number
  notes: string
  status: 'richiesto' | 'confermato' | 'completato' | 'annullato'
}

export const SERVICES: DemoService[] = [
  { id: 'taglio-uomo', name: 'Taglio uomo', description: 'Taglio con lavaggio e styling finale.', category: 'taglio', priceCents: 2500, minutes: 30 },
  { id: 'taglio-bambino', name: 'Taglio bambino', description: 'Taglio per bambini fino a 10 anni.', category: 'taglio', priceCents: 1800, minutes: 30 },
  { id: 'taglio-barba', name: 'Taglio e barba', description: 'Taglio completo e rifinitura della barba.', category: 'taglio', priceCents: 3800, minutes: 60 },
  { id: 'barba', name: 'Barba modellata', description: 'Rifinitura a forbice o macchinetta con rasatura del contorno.', category: 'barba', priceCents: 2000, minutes: 30 },
  { id: 'colore-radice', name: 'Colore radice', description: 'Ritocco della ricrescita con colore professionale.', category: 'colore', priceCents: 4500, minutes: 90 },
  { id: 'balayage', name: 'Balayage', description: 'Schiariture luminose su tutta la lunghezza.', category: 'colore', priceCents: 7500, minutes: 150 },
  { id: 'piega', name: 'Piega', description: 'Piega con asciugatura e finitura.', category: 'trattamento', priceCents: 2000, minutes: 30 },
  { id: 'trattamento', name: 'Trattamento ristrutturante', description: 'Maschera ristrutturante con massaggio alla cute.', category: 'trattamento', priceCents: 2500, minutes: 45 },
]

export const CATEGORIES: { id: DemoService['category']; label: string }[] = [
  { id: 'taglio', label: 'Taglio' },
  { id: 'barba', label: 'Barba' },
  { id: 'colore', label: 'Colore' },
  { id: 'trattamento', label: 'Trattamenti' },
]

export const serviceById = (id: string) => SERVICES.find((item) => item.id === id)

// --- Date e orari ---------------------------------------------------------

export function todayKey(): string {
  const now = new Date()
  return toKey(now.getFullYear(), now.getMonth(), now.getDate())
}

export function toKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

export function addDays(key: string, days: number): string {
  const date = parseKey(key)
  date.setDate(date.getDate() + days)
  return toKey(date.getFullYear(), date.getMonth(), date.getDate())
}

export function timeLabel(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

export function priceLabel(cents: number): string {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(cents / 100)
}

export function durationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

export function dayLabel(key: string, style: 'long' | 'short' = 'long'): string {
  return new Intl.DateTimeFormat('it-IT', style === 'long'
    ? { weekday: 'long', day: 'numeric', month: 'long' }
    : { weekday: 'short', day: 'numeric', month: 'short' }).format(parseKey(key))
}

// Orari del salone: lunedì-venerdì 9-13 e 14-19, sabato 9-13 e 14-17, domenica chiuso.
function openingRanges(key: string): [number, number][] {
  const weekday = parseKey(key).getDay()
  if (weekday === 0) return []
  if (weekday === 6) return [[9 * 60, 13 * 60], [14 * 60, 17 * 60]]
  return [[9 * 60, 13 * 60], [14 * 60, 19 * 60]]
}

// Occupato finto ma stabile: lo stesso giorno mostra sempre gli stessi buchi.
function fakeBusy(key: string, start: number): boolean {
  let hash = 0
  for (const char of `${key}-${start}`) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash % 100 < 38
}

export function freeSlots(key: string, minutes: number, booked: DemoAppointment[]): number[] {
  if (key < todayKey()) return []
  const now = new Date()
  const nowMinutes = key === todayKey() ? now.getHours() * 60 + now.getMinutes() + 60 : 0
  const taken = booked
    .filter((item) => item.date === key && item.status !== 'annullato')
    .map((item) => [item.startMinutes, item.startMinutes + (serviceById(item.serviceId)?.minutes ?? 30)])

  const result: number[] = []
  for (const [open, close] of openingRanges(key)) {
    for (let start = open; start + minutes <= close; start += 30) {
      if (start < nowMinutes) continue
      if (fakeBusy(key, start)) continue
      if (taken.some(([a, b]) => start < b && start + minutes > a)) continue
      result.push(start)
    }
  }
  return result
}

// --- Stato condiviso -----------------------------------------------------

type Store = {
  ready: boolean
  user: DemoUser | null
  appointments: DemoAppointment[]
  signIn: (user: DemoUser) => void
  signOut: () => void
  book: (input: Omit<DemoAppointment, 'id' | 'status'>) => DemoAppointment
  cancel: (id: string) => void
  reset: () => void
}

const KEY = 'anteprima-salone-v1'
const DemoContext = createContext<Store | null>(null)

function sampleHistory(): DemoAppointment[] {
  const today = todayKey()
  return [
    { id: 'esempio-1', serviceId: 'taglio-barba', date: addDays(today, -24), startMinutes: 10 * 60, notes: '', status: 'completato' },
    { id: 'esempio-2', serviceId: 'piega', date: addDays(today, -52), startMinutes: 16 * 60 + 30, notes: '', status: 'completato' },
  ]
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<DemoUser | null>(null)
  const [appointments, setAppointments] = useState<DemoAppointment[]>([])

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
      if (saved) {
        setUser(saved.user ?? null)
        setAppointments(saved.appointments ?? [])
      }
    } catch {
      // dati rovinati: si riparte da zero
    }
    setReady(true)
  }, [])

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ user, appointments }))
  }, [ready, user, appointments])

  const signIn = useCallback((next: DemoUser) => {
    setUser(next)
    setAppointments((list) => (list.some((item) => item.id.startsWith('esempio')) ? list : [...list, ...sampleHistory()]))
  }, [])

  const signOut = useCallback(() => setUser(null), [])

  const book = useCallback((input: Omit<DemoAppointment, 'id' | 'status'>) => {
    const created: DemoAppointment = { ...input, id: `p-${Date.now().toString(36)}`, status: 'richiesto' }
    setAppointments((list) => [...list, created])
    return created
  }, [])

  const cancel = useCallback((id: string) => {
    setAppointments((list) => list.map((item) => (item.id === id ? { ...item, status: 'annullato' } : item)))
  }, [])

  const reset = useCallback(() => {
    setUser(null)
    setAppointments([])
  }, [])

  const value = useMemo(
    () => ({ ready, user, appointments, signIn, signOut, book, cancel, reset }),
    [ready, user, appointments, signIn, signOut, book, cancel, reset],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo(): Store {
  const store = useContext(DemoContext)
  if (!store) throw new Error('useDemo fuori da DemoProvider')
  return store
}

export const STATUS_TEXT: Record<DemoAppointment['status'], string> = {
  richiesto: 'In attesa di conferma',
  confermato: 'Confermato',
  completato: 'Completato',
  annullato: 'Annullato',
}

export const STATUS_STYLE: Record<DemoAppointment['status'], string> = {
  richiesto: 'border-gold/50 bg-gold-soft/30 text-ink',
  confermato: 'border-success/40 bg-success/5 text-success',
  completato: 'border-line bg-paper text-muted',
  annullato: 'border-danger/30 bg-danger/5 text-danger',
}
