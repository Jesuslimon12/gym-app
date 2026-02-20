// Script para crear el primer usuario admin
// Uso: node create-admin.js
// Elimina este archivo después de usarlo

const fs = require('fs')
const path = require('path')
const { createClient } = require('@supabase/supabase-js')

// ─── Configura aquí tus datos ────────────────────────────────────────────────
const ADMIN_EMAIL    = 'crisrl@live.com.mx'   // <-- cambia
const ADMIN_PASSWORD = 'Limon244@'      // <-- cambia (min 6 caracteres)
const ADMIN_NOMBRE   = 'Jesús'           // <-- cambia
const ADMIN_APELLIDO = 'Limón'       // <-- cambia
// ─────────────────────────────────────────────────────────────────────────────

// Leer .env.local
function loadEnv() {
  const envPath = path.join(__dirname, '.env.local')
  const raw = fs.readFileSync(envPath, 'utf8')
  const env = {}
  raw.split('\n').forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const idx = trimmed.indexOf('=')
    if (idx === -1) return
    const key = trimmed.slice(0, idx).trim()
    const value = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '')
    env[key] = value
  })
  return env
}

async function main() {
  const env = loadEnv()
  const supabaseUrl      = env['NEXT_PUBLIC_SUPABASE_URL']
  const serviceRoleKey   = env['SUPABASE_SERVICE_ROLE_KEY']

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('❌ No se encontraron NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local')
    process.exit(1)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  console.log('Creando usuario en Supabase Auth...')
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
  })

  if (authError) {
    console.error('❌ Error al crear usuario Auth:', authError.message)
    process.exit(1)
  }

  const userId = authData.user.id
  console.log('✅ Usuario Auth creado:', userId)

  console.log('Creando perfil de admin...')
  const { error: profileError } = await supabase.from('profiles').insert({
    id: userId,
    role: 'admin',
    first_name: ADMIN_NOMBRE,
    last_name: ADMIN_APELLIDO,
  })

  if (profileError) {
    console.error('❌ Error al crear perfil:', profileError.message)
    console.log('   El usuario Auth fue creado con ID:', userId)
    console.log('   Crea el perfil manualmente en SQL Editor:')
    console.log(`   INSERT INTO profiles (id, role, first_name, last_name)`)
    console.log(`   VALUES ('${userId}', 'admin', '${ADMIN_NOMBRE}', '${ADMIN_APELLIDO}');`)
    process.exit(1)
  }

  console.log('✅ Perfil creado correctamente')
  console.log('')
  console.log('══════════════════════════════════════')
  console.log('  Admin creado exitosamente')
  console.log(`  Email:    ${ADMIN_EMAIL}`)
  console.log(`  Password: ${ADMIN_PASSWORD}`)
  console.log('══════════════════════════════════════')
  console.log('')
  console.log('⚠️  Elimina este archivo: delete create-admin.js')
}

main()
