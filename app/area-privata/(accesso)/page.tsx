import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { PasswordField } from '@/components/auth/password-field'
import { getSessionUser, isStaffRole } from '@/lib/auth'

export const metadata: Metadata = {
  title: { absolute: 'Area privata' },
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

type Search = Promise<{ errore?: string; next?: string; registrato?: string }>

/** Unico ingresso: login per chi non è dentro, smistamento per ruolo per chi lo è. */
export default async function AreaPrivataPage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams
  const session = await getSessionUser().catch(() => null)
  if (session) redirect(isStaffRole(session.profile.role) ? '/area-privata/salone' : '/area-privata/cliente')

  return (
    <div className='container-site flex min-h-[70vh] items-center justify-center py-16'>
      <div className='w-full max-w-md space-y-6'>
        <div className='space-y-3 text-center'>
          <p className='eyebrow'>Area privata</p>
          <h1 className='text-4xl'>Bentornato.</h1>
          <p className='text-sm text-muted'>Clienti e salone entrano da qui.</p>
        </div>

        {params.registrato && (
          <p className='rounded-lg border border-success/30 bg-success/5 px-4 py-3 text-sm text-success' role='status'>
            Account creato. Controlla la tua email e poi accedi.
          </p>
        )}

        {params.errore && (
          <p className='rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger' role='alert'>
            {params.errore}
          </p>
        )}

        <form action='/api/account/accedi' method='post' className='card space-y-4'>
          <input type='hidden' name='next' value={params.next ?? '/area-privata/cliente'} />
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

        <p className='text-center text-sm text-muted'>
          Non hai un account? <Link href='/area-privata/registrati' className='font-medium text-ink underline hover:text-gold'>Registrati</Link>
        </p>
      </div>
    </div>
  )
}
