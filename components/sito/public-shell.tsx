import { getTranslations } from 'next-intl/server'
import { SiteHeader } from '@/components/sito/site-header'
import { SiteFooter } from '@/components/sito/site-footer'
import { getSessionUser } from '@/lib/auth'

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const [session, t] = await Promise.all([getSessionUser().catch(() => null), getTranslations('common')])
  const privateLabel = t('privateArea')

  return (
    <div className='flex min-h-screen flex-col'>
      <SiteHeader isLoggedIn={Boolean(session)} privateLabel={privateLabel} />
      <main className='flex-1'>{children}</main>
      <SiteFooter privateLabel={privateLabel} />
    </div>
  )
}
