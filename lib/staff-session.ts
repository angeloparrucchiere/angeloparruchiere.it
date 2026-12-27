import 'server-only'
import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getSessionUser, isStaffRole } from '@/lib/auth'
import type { Profile } from '@/lib/db/types'

type StaffSession = {
  email: string
  profile: Profile
}

/**
 * Le API staff accettano due modi di accesso:
 * - la sessione nei cookie (login unico da /accedi, usata dall'agenda);
 * - un token Supabase in Authorization: Bearer (pannello /staff/prenotazioni).
 * In entrambi i casi il ruolo si legge da profiles, mai dal browser.
 */
export async function requireStaffSession(request: Request): Promise<StaffSession> {
  const authorization = request.headers.get('authorization') ?? ''

  if (!authorization.startsWith('Bearer ')) {
    const session = await getSessionUser().catch(() => null)
    if (!session) throw new Error('STAFF_UNAUTHENTICATED')
    if (!isStaffRole(session.profile.role)) throw new Error('STAFF_FORBIDDEN')
    return { email: session.email, profile: session.profile }
  }

  const admin = createAdminClient()
  const { data, error } = await admin.auth.getUser(authorization.slice(7))
  if (error || !data.user) throw new Error('STAFF_UNAUTHENTICATED')

  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('id, role, first_name, last_name, phone, marketing_consent, created_at')
    .eq('id', data.user.id)
    .maybeSingle<Profile>()
  if (profileError) throw profileError
  if (!profile || !isStaffRole(profile.role)) throw new Error('STAFF_FORBIDDEN')

  return { email: data.user.email ?? '', profile }
}

export function staffAuthError(error: unknown) {
  const message = error instanceof Error ? error.message : ''
  if (message === 'STAFF_UNAUTHENTICATED') {
    return NextResponse.json({ ok: false, error: 'Sessione scaduta. Accedi di nuovo.' }, { status: 401 })
  }
  if (message === 'STAFF_FORBIDDEN') {
    return NextResponse.json({ ok: false, error: 'Non hai i permessi per l’area privata.' }, { status: 403 })
  }
  return null
}
