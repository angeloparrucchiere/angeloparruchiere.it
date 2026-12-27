import type { Metadata, Viewport } from 'next'
import { AgendaFrame } from '@/components/agenda/agenda-frame'
import { GestionaleProvider } from '@/components/agenda/gestionale-context'

// Anteprima del gestionale senza login: solo dati finti, nessun dato del database.
export const metadata: Metadata = { title: 'Anteprima gestionale', robots: { index: false, follow: false } }
export const viewport: Viewport = { themeColor: '#0b0b0b' }

const BASE = '/area-privata/prova'

export default function ProvaLayout({ children }: { children: React.ReactNode }) {
  return (
    <GestionaleProvider demo base={BASE}>
      <AgendaFrame name='Titolare' base={BASE} demo>
        {children}
      </AgendaFrame>
    </GestionaleProvider>
  )
}
