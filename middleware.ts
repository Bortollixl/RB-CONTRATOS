import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

async function getUserWithTimeout(supabase, ms = 5000) {
  const { data, error } = await Promise.race([
    supabase.auth.getUser(),
    new Promise((_, reject) => setTimeout(() => reject(new Error('supabase-auth-timeout')), ms))
  ])
  if (error) return null
  return data.user ?? null
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            request.cookies.set(name, value, options)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  let user = null
  try {
    user = await getUserWithTimeout(supabase, 5000)
  } catch {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[middleware] Failed to load Supabase session. Proceeding as unauthenticated.')
    }
    user = null
  }

  const protected_paths = ['/dashboard','/contratos','/locadores','/imoveis','/moradores']
  const isProtected = protected_paths.some(p => request.nextUrl.pathname.startsWith(p))
  const isAuth = request.nextUrl.pathname.startsWith('/login')
  if (!user && isProtected) return NextResponse.redirect(new URL('/login', request.url))
  if (user && isAuth) return NextResponse.redirect(new URL('/dashboard', request.url))
  return supabaseResponse
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'] }
