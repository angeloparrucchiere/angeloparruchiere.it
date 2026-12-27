import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createStatelessClient } from '@/lib/supabase/auth-client'
import { setAuthCookies } from '@/lib/auth-cookies'
import { loginSchema } from '@/lib/validation/schemas'
import { safeNext } from '@/lib/urls'
import { clientIp, rateLimit } from '@/lib/rate-limit'

const DEFAULT_NEXT = '/area-privata/cliente'

// 303: dopo un POST il browser apre la pagina con GET.
function goTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url), 303)
}

function backWithError(request: Request, message: string, next: string) {
  const params = new URLSearchParams({ errore: message })
  if (next !== DEFAULT_NEXT) params.set('next', next)
  return goTo(request, `/area-privata?${params}`)
}

export async function POST(request: Request) {
  const form = await request.formData()
  const email = String(form.get('email') ?? '')
  const password = String(form.get('password') ?? '')
  const next = safeNext(form.get('next'), DEFAULT_NEXT)

  const limit = rateLimit(`accedi:${clientIp(request)}`, 10, 10 * 60 * 1000)
  if (!limit.allowed) return backWithError(request, 'Troppe richieste. Riprova tra qualche minuto.', next)

  const parsed = loginSchema.safeParse({ email, password })
  if (!parsed.success) return backWithError(request, parsed.error.issues[0]?.message ?? 'Dati non validi', next)

  try {
    const supabase = createStatelessClient()
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data)
    if (error || !data.session) return backWithError(request, 'Email o password non corretti.', next)

    // Il titolare e lo staff entrano direttamente nell'area privata.
    let destination = next
    if (next === DEFAULT_NEXT) {
      const { data: profile } = await createAdminClient()
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle<{ role: string }>()
      if (profile?.role === 'staff' || profile?.role === 'admin') destination = '/area-privata/salone'
    }

    const response = goTo(request, destination)
    setAuthCookies(response, data.session)
    return response
  } catch {
    return backWithError(request, 'Accesso non disponibile in questo momento. Riprova tra poco.', next)
  }
}
