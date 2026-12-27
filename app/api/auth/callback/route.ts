import { NextResponse } from 'next/server'
import { createAuthClient } from '@/lib/supabase/auth-client'
import { baseUrl, withQuery } from '@/lib/urls'

/** Callback del link nelle email: scambia il codice con una sessione. */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const next = url.searchParams.get('next') ?? '/area-privata/reset-password'
  // Accetta anche il vecchio indirizzo, presente nelle email gia inviate.
  const target = next.endsWith('/reset-password') ? '/area-privata/reset-password' : '/area-privata/cliente'

  if (!code) {
    return NextResponse.redirect(baseUrl(request) + withQuery('/area-privata', { errore: 'Link non valido o scaduto.' }))
  }

  const supabase = await createAuthClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    return NextResponse.redirect(baseUrl(request) + withQuery('/area-privata', { errore: 'Link non valido o scaduto. Chiedine uno nuovo.' }))
  }

  return NextResponse.redirect(baseUrl(request) + target)
}

export const dynamic = 'force-dynamic'