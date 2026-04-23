import { createClient } from '@supabase/supabase-js'

const url    = process.env.NEXT_PUBLIC_SUPABASE_URL
const secret = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !secret) {
  console.error('Faltan variables de entorno. Ejecuta con:')
  console.error('NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/crear-usuario.mjs')
  process.exit(1)
}

const admin = createClient(url, secret, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const email    = process.argv[2]
const password = process.argv[3]

if (!email || !password) {
  console.error('Uso: node scripts/crear-usuario.mjs <email> <contraseña>')
  process.exit(1)
}

const { data, error } = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
})

if (error) {
  console.error('Error:', error.message)
} else {
  console.log('✓ Usuario creado:', data.user.email)
}
