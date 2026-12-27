import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from './next-intl.config'

const i18nMiddleware = createMiddleware(routing)

// Route fuori dal prefisso locale: non devono ricevere il redirect i18n.
const NON_LOCALE_PREFIXES = [
  '/accedi',
  '/registrati',
  '/password-dimenticata',
  '/area-clienti',
  '/agenda',
  '/anteprima',
  '/staff',
  '/reset-password',
  '/api',
]

function isNonLocalePath(pathname: string) {
  return NON_LOCALE_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  )
}

/**
 * Proxy (Next 16): unisce il redirect i18n (next-intl v4) e il refresh
 * della sessione Supabase a ogni navigazione.
 */
export async function proxy(request: NextRequest) {
  const isLocalePath = !isNonLocalePath(request.nextUrl.pathname)

  // La risposta di next-intl va conservata: porta l'header con la lingua
  // che le pagine leggono (html lang, testi).
  let response = isLocalePath ? i18nMiddleware(request) : NextResponse.next({ request })
  if (response.headers.get('location')) return response

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) return response

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value)
        }
        if (!isLocalePath) response = NextResponse.next({ request })
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options)
        }
      },
    },
  })

  await supabase.auth.getUser()
  return response
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
}