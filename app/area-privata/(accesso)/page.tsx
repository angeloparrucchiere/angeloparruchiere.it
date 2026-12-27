import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { PasswordField } from '@/components/auth/password-field'
import { getSessionUser, isStaffRole } from '@/lib/auth'

export const metadata: Metadata = {
  title: { absolute: 'Gestionale del salone' },
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

type Search = Promise<{ errore?: string; next?: string }>

/** Ingresso del gestionale: solo staff e admin. I clienti usano l'account della web app. */
export default async function AreaPrivataPage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams
  const session = await getSessionUser().catch(() => null)
  if (session) redirect(isStaffRole(session.profile.role) ? '/area-privata/salone' : '/')

  return (
    <div className='container-site flex min-h-[70vh] items-center justify-center py-16'>
      <div className='w-full max-w-md space-y-6'>
        <div className='space-y-3 text-center'>
          <p className='eyebrow'>Gestionale</p>
          <h1 className='text-4xl'>Il tuo salone.</h1>
          <p className='text-sm text-muted'>Agenda, prenotazioni e magazzino. Accesso riservato al salone.</p>
        </div>

        {params.errore && (
          <p className='rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger' role='alert'>
            {params.errore}
          </p>
        )}

        <form action='/api/account/accedi' method='post' className='card space-y-4'>
          <input type='hidden' name='next' value={params.next ?? '/area-privata/salone'} />
          <div>
            <label className='field-label' htmlFor='login-email'>Email</label>
            <input id='login-email' name='email' type='email' autoComplete='email' required className='field-input' />
          </div>
          <div>
            <label className='field-label' htmlFor='login-password'>Password</label>
            <PasswordField id='login-password' name='password' autoComplete='current-password' />
          </div>
          <button type='submit' className='btn-primary w-full'>Accedi</button>
          <p className='text-center text-xs text-muted'>
            <Link href='/area-privata/password-dimenticata' className='underline hover:text-gold'>Password dimenticata?</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
