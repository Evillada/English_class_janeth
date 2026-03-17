import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const hasSupabaseConfig = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  )

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  if (!hasSupabaseConfig()) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })
  let user: { id: string } | null = null

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            supabaseResponse = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )
    const { data: { user: u } } = await supabase.auth.getUser()
    user = u

    if (pathname === '/login' && user) {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      const role = (profile as { role?: string } | null)?.role
      const dest = role === 'ADMIN' ? '/admin' : '/portal'
      return NextResponse.redirect(new URL(dest, request.url))
    }
  } catch {
    return NextResponse.next({ request })
  }

  if (pathname.startsWith('/admin') || pathname.startsWith('/portal')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/admin/:path*', '/portal/:path*', '/login'],
}
