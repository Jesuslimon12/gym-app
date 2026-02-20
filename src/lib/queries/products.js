import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function getProducts({ includeInactive = false } = {}) {
  const supabase = await getSupabaseServerClient()
  let query = supabase
    .from('products')
    .select('id, name, description, price, stock, image_url, is_active, created_at')
    .order('name')

  if (!includeInactive) query = query.eq('is_active', true)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function getProductById(id) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from('products').select('*').eq('id', id).single()
  if (error) throw error
  return data
}

export async function getProductSales() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('product_sales')
    .select(`
      id, total_amount, sold_at, notes,
      profiles!product_sales_client_id_fkey(first_name, last_name),
      product_sale_items(
        quantity, unit_price, subtotal,
        products(name)
      )
    `)
    .order('sold_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getMyPurchases() {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('product_sales')
    .select(`
      id, total_amount, sold_at,
      product_sale_items(
        quantity, unit_price, subtotal,
        products(name)
      )
    `)
    .eq('client_id', user.id)
    .order('sold_at', { ascending: false })

  if (error) throw error
  return data ?? []
}
