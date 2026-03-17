/**
 * Crea un usuario admin en Supabase Auth y actualiza el perfil a ADMIN.
 * Uso: ADMIN_EMAIL=x@y.com ADMIN_PASSWORD=xxx node scripts/create-admin.js
 * Requiere .env con SUPABASE_SERVICE_ROLE_KEY y NEXT_PUBLIC_SUPABASE_URL (o SUPABASE_PROJECT_REF).
 */
require('dotenv').config()
const https = require('https')

const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const PROJECT_REF = URL ? URL.replace('https://', '').replace('.supabase.co', '') : process.env.SUPABASE_PROJECT_REF
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || ''

if (!KEY || !PROJECT_REF) {
  console.error('Falta SUPABASE_SERVICE_ROLE_KEY o NEXT_PUBLIC_SUPABASE_URL/SUPABASE_PROJECT_REF en .env')
  process.exit(1)
}
if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 6) {
  console.error('Define ADMIN_PASSWORD (mín. 6 caracteres) o ADMIN_EMAIL en .env o al ejecutar.')
  process.exit(1)
}

function req(path, method, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body ?? {})
    const opts = {
      hostname: PROJECT_REF + '.supabase.co',
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        apikey: KEY,
        Authorization: 'Bearer ' + KEY,
        Prefer: 'return=representation',
      },
    }
    const r = https.request(opts, (res) => {
      let d = ''
      res.on('data', (c) => (d += c))
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(d) })
        } catch {
          resolve({ status: res.statusCode, body: d })
        }
      })
    })
    r.on('error', reject)
    r.write(data)
    r.end()
  })
}

async function main() {
  console.log('1. Creando usuario...')
  const u = await req('/auth/v1/admin/users', 'POST', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: ADMIN_EMAIL.split('@')[0] },
  })

  if (!u.body?.id) {
    console.log('Error:', u.body?.msg || JSON.stringify(u.body))
    return
  }

  const uid = u.body.id
  console.log('User ID:', uid)

  console.log('2. Actualizando perfil a ADMIN...')
  const p = await req('/rest/v1/profiles?id=eq.' + uid, 'PATCH', { role: 'ADMIN' })
  console.log('Profile update status:', p.status)

  console.log('\n=== ACCESOS ===')
  console.log('Email:   ', ADMIN_EMAIL)
  console.log('Password:', '(la que definiste)')
  console.log('URL:     ', process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000', '/login')
}

main().catch(console.error)
