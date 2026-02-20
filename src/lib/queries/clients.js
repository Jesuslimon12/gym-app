import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function getClients() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      id, first_name, last_name, phone, birth_date, is_active, created_at,
      client_active_memberships(is_active, expires_at)
    `)
    .eq('role', 'client')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getClientById(id) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('profiles')
    .select(`
      id, first_name, last_name, phone, birth_date, is_active, created_at,
      client_active_memberships(is_active, expires_at, plan_id, starts_at)
    `)
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

export async function getClientEmail(id) {
  const adminClient = (await import('@supabase/supabase-js')).createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
  const { data } = await adminClient.auth.admin.getUserById(id)
  return data?.user?.email ?? null
}
