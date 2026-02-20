import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function getMembershipPlans({ activeOnly = true } = {}) {
  const supabase = await getSupabaseServerClient()
  let query = supabase
    .from('membership_plans')
    .select('id, name, duration_type, duration_days, price, description, is_active')
    .order('price')

  if (activeOnly) query = query.eq('is_active', true)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function getMembershipPayments({ clientId } = {}) {
  const supabase = await getSupabaseServerClient()
  let query = supabase
    .from('membership_payments')
    .select(`
      id, amount_paid, paid_at, starts_at, expires_at, notes,
      profiles!membership_payments_client_id_fkey(first_name, last_name),
      membership_plans(name, duration_type)
    `)
    .order('paid_at', { ascending: false })

  if (clientId) query = query.eq('client_id', clientId)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function getMyMembershipPayments() {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []
  return getMembershipPayments({ clientId: user.id })
}
