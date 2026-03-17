import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone')
    .eq('role', 'GUARDIAN')
    .order('full_name')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { full_name, email, password, phone } = body

  if (!full_name?.trim() || !email?.trim() || !password || password.length < 6) {
    return NextResponse.json(
      { error: 'Se requieren nombre, email y contraseña (mín. 6 caracteres)' },
      { status: 400 }
    )
  }

  const admin = createAdminClient()

  const { data: newUser, error: authError } = await admin.auth.admin.createUser({
    email: email.trim(),
    password: String(password),
    email_confirm: true,
    user_metadata: { full_name: full_name.trim() },
  })

  if (authError) {
    return NextResponse.json({ error: authError.message }, { status: 400 })
  }

  if (!newUser.user?.id) {
    return NextResponse.json({ error: 'Error al crear el usuario' }, { status: 500 })
  }

  const { error: updateError } = await admin
    .from('profiles')
    .update({ full_name: full_name.trim(), phone: phone?.trim() || null })
    .eq('id', newUser.user.id)

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 })
  }

  const { data: created } = await admin
    .from('profiles')
    .select('id, full_name, email, phone')
    .eq('id', newUser.user.id)
    .single()

  return NextResponse.json(created, { status: 201 })
}
