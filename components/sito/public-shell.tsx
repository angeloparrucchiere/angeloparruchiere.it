import { SiteHeader } from '@/components/sito/site-header'
import { SiteFooter } from '@/components/sito/site-footer'
import { getSessionUser } from '@/lib/auth'

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser().catch(() => null)
  const isStaff = session?.profile.role === 'staff' || session?.profile.role === 'admin'

  return (
    <div className='flex min-h-screen flex-col'>
      <SiteHeader isLoggedIn={Boolean(session)} isStaff={isStaff} />
      <main className='flex-1'>{children}</main>
      <SiteFooter />
      {isStaff ? <PrivateShortcut /> : null}
    </div>
  )
}

function PrivateShortcut() {
  return (
    <a
      href='/agenda'
      className='fixed bottom-5 right-5 z-50 rounded-full border border-ink bg-ink px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-gold shadow-lg'
    >
      Apri la tua agenda
    </a>
  )
}
