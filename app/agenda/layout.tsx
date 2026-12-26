import type { Metadata } from 'next'

// Area interna del salone: non deve comparire nei motori di ricerca.
// Va protetta con login staff prima di collegarla ai dati veri (vedi docs/area-privata.md).
export const metadata: Metadata = {
  title: 'Agenda',
  robots: { index: false, follow: false },
}

export default function AgendaLayout({ children }: { children: React.ReactNode }) {
  return children
}
