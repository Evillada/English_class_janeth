/**
 * Establece una nueva contraseña para el usuario admin existente.
 * Uso: node scripts/set-admin-password.js
 * Requiere .env con SUPABASE_SERVICE_ROLE_KEY y NEXT_PUBLIC_SUPABASE_URL.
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

// Contraseña temporal para el admin (cámbiala después en la app o en Supabase Dashboard)
const NEW_PASSWORD = process.env.ADMIN_NEW_PASSWORD || 'Admin2026!'

if (!KEY || !PROJECT_REF) {
  console.error('Falta SUPABASE_SERVICE_ROLE_KEY o NEXT_PUBLIC_SUPABASE_URL en .env')
  process.exit(1)
}

function req(pathName, method, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : ''
    const opts = {
      hostname: PROJECT_REF + '.supabase.co',
      path: pathName,
      method,
      headers: {
        'Content-Type': 'application/json',
        apikey: KEY,
        Authorization: 'Bearer ' + KEY,
      },
    }
    if (data) opts.headers['Content-Length'] = Buffer.byteLength(data)
    const r = https.request(opts, (res) => {
      let d = ''
      res.on('data', (c) => (d += c))
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(d || '{}') })
        } catch {
          resolve({ status: res.statusCode, body: d })
        }
      })
    })
    r.on('error', reject)
    if (data) r.write(data)
    r.end()
  })
}

async function main() {
  // 1. Listar usuarios y obtener el admin
  const authRes = await req('/auth/v1/admin/users', 'GET')
  const users = authRes?.body?.users || []
  const admin = users.find((u) => u.email === 'villadaesteban064@gmail.com') || users.find((u) => u.role === 'authenticated')
  if (!admin) {
    console.error('No se encontró usuario admin. Crea uno con: ADMIN_EMAIL=x@y.com ADMIN_PASSWORD=xxx node scripts/create-admin.js')
    process.exit(1)
  }

  // 2. Actualizar contraseña
  const updateRes = await req('/auth/v1/admin/users/' + admin.id, 'PUT', { password: NEW_PASSWORD })
  if (updateRes.status < 200 || updateRes.status >= 300) {
    console.error('Error al actualizar contraseña:', updateRes.body)
    process.exit(1)
  }

  console.log('Contraseña actualizada correctamente.\n')
  console.log('=== Acceso al login ===')
  console.log('Email:   ', admin.email)
  console.log('Password:', NEW_PASSWORD)
  console.log('URL:     ', process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000', '/login')
  console.log('\nRecomendación: cambia la contraseña después de entrar (Supabase Dashboard → Authentication → Users).')
}

main().catch((e) => {
  console.error(e.message || e)
  process.exit(1)
})
