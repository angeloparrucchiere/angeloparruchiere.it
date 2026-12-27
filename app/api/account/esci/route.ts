import { NextResponse } from 'next/server'
import { clearAuthCookies } from '@/lib/auth-cookies'

export async function POST(request: Request) {
  // 303: dopo il POST il browser apre la home con GET, con i cookie gia cancellati.
  const response = NextResponse.redirect(new URL('/', request.url), 303)
  clearAuthCookies(response, request)
  return response
}
