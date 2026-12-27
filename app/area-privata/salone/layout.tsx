import type { Metadata, Viewport } from 'next'
import { AgendaFrame } from '@/components/agenda/agenda-frame'
import { requireStaffPage } from '@/lib/auth'

// Area privata del titolare: mai indicizzata, aperta solo dopo il login
// con un account che in profiles ha ruolo staff o admin.
export const metadata: Metadata = {
  title: 'Agenda',
  robots: { index: false, follow: false },
}

export const viewport: Viewport = { themeColor: '#0b0b0b' }

export default async function AgendaLayout({ children }: { children: React.ReactNode }) {
  const session = await requireStaffPage('/area-privata/salone')
  return <AgendaFrame name={session.profile.first_name || 'Angelo'}>{children}</AgendaFrame>
}
