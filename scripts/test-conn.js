const fs = require('fs')
const path = require('path')
const { Client } = require('pg')

// Load .env from project root when running via pnpm (cwd is project root)
const envPath = path.resolve(process.cwd(), '.env')
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8')
  content.split('\n').forEach((line) => {
    const m = line.match(/^([^#=]+)=(.*)$/)
    if (m) process.env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '')
  })
}

const DIRECT_URL = process.env.DIRECT_URL
const REF = process.env.SUPABASE_PROJECT_REF || (DIRECT_URL && (DIRECT_URL.match(/@db\.([^.]+)\.supabase\.co/) || [])[1])

if (!DIRECT_URL && !REF) {
  console.log('Usa .env con DIRECT_URL o SUPABASE_PROJECT_REF. Ejemplo: cp .env.example .env')
  process.exit(1)
}

function parseDbUrl(url) {
  try {
    const u = new URL(url)
    return {
      host: u.hostname,
      port: parseInt(u.port || '5432', 10),
      user: u.username,
      password: u.password,
      database: u.pathname.slice(1) || 'postgres',
      ssl: { rejectUnauthorized: false },
    }
  } catch {
    return null
  }
}

const configs = []
if (DIRECT_URL) {
  const parsed = parseDbUrl(DIRECT_URL)
  if (parsed) configs.push({ ...parsed, name: 'DIRECT_URL' })
}
if (REF && process.env.SUPABASE_DB_PASSWORD) {
  const PASSWORD = process.env.SUPABASE_DB_PASSWORD
  configs.push(
    { host: `db.${REF}.supabase.co`, port: 5432, user: 'postgres', password: PASSWORD, database: 'postgres', ssl: { rejectUnauthorized: false }, name: 'direct-5432' },
    { host: `aws-0-sa-east-1.pooler.supabase.com`, port: 6543, user: `postgres.${REF}`, password: PASSWORD, database: 'postgres', ssl: { rejectUnauthorized: false }, name: 'pooler-sa-6543' }
  )
}

if (configs.length === 0) {
  console.log('Configura DIRECT_URL o SUPABASE_PROJECT_REF + SUPABASE_DB_PASSWORD en .env')
  process.exit(1)
}

async function tryConn(cfg) {
  const c = new Client({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: cfg.database,
    ssl: cfg.ssl,
    connectionTimeoutMillis: 5000,
  })
  try {
    await c.connect()
    await c.query('SELECT version()')
    await c.end()
    return cfg.name + ': CONNECTED'
  } catch (e) {
    return cfg.name + ': ' + (e.message || '').slice(0, 80)
  }
}

Promise.all(configs.map(tryConn)).then((results) => results.forEach((r) => console.log(r)))
