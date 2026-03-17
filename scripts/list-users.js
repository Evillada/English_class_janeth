/**
 * Lista usuarios existentes en Supabase Auth y su rol en profiles.
 * Uso: node scripts/list-users.js
 * Requiere .env con SUPABASE_SERVICE_ROLE_KEY y NEXT_PUBLIC_SUPABASE_URL.
 *
 * Las contraseñas NO se pueden leer (están hasheadas en Supabase).
 * Si no recuerdas la contraseña: Supabase Dashboard → Authentication → Users → ... → Reset password.
 */
const fs = require('fs')
const path = require('path')
const https = require('https')

const envPath = path.resolve(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8')
  content.split('\n').forEach((line) => {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '')
  })
}

const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const PROJECT_REF = URL ? URL.replace('https://', '').replace('.supabase.co', '') : process.env.SUPABASE_PROJECT_REF

if (!KEY || !PROJECT_REF) {
  console.error('Falta SUPABASE_SERVICE_ROLE_KEY o NEXT_PUBLIC_SUPABASE_URL en .env')
  process.exit(1)
}

function req(path, method) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: PROJECT_REF + '.supabase.co',
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        apikey: KEY,
        Authorization: 'Bearer ' + KEY,
      },
    }
    const r = https.request(opts, (res) => {
      let d = ''
      res.on('data', (c) => (d += c))
      res.on('end', () => {
        try {
          resolve(JSON.parse(d))
        } catch {
          resolve(d)
        }
      })
    })
    r.on('error', reject)
    r.end()
  })
}

async function main() {
  console.log('Usuarios en Supabase Auth y perfil (rol):\n')

  const authRes = await req('/auth/v1/admin/users', 'GET')
  const users = authRes?.users || []
  if (users.length === 0) {
    console.log('No hay usuarios. Crea uno con: ADMIN_EMAIL=x@y.com ADMIN_PASSWORD=xxx node scripts/create-admin.js')
    return
  }

  const profilesRes = await req('/rest/v1/profiles?select=id,email,role,full_name', 'GET')
  const profiles = Array.isArray(profilesRes) ? profilesRes : []

  const byId = new Map(profiles.map((p) => [p.id, p]))

  for (const u of users) {
    const p = byId.get(u.id)
    const role = p?.role ?? '(sin perfil)'
    const name = p?.full_name ?? u.user_metadata?.full_name ?? '-'
    console.log('  Email:', u.email)
    console.log('  Nombre:', name)
    console.log('  Rol:', role)
    console.log('  ID:', u.id)
    console.log('  ---')
  }

  console.log('\nLas contraseñas no se pueden ver (están hasheadas).')
  console.log('Si no recuerdas la contraseña: Supabase Dashboard → Authentication → Users → ... → Reset password.')
}

main().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
