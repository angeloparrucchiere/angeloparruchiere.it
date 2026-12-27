import type { Metadata } from 'next'
import { DemoShell } from '@/components/anteprima/demo-shell'

// Anteprima della web app clienti con dati finti: non va indicizzata.
export const metadata: Metadata = {
  title: 'Anteprima area clienti',
  robots: { index: false, follow: false },
}

export default function AnteprimaLayout({ children }: { children: React.ReactNode }) {
  return <DemoShell>{children}</DemoShell>
}
