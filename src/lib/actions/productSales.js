'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function createProductSale({ clientId, items, notes }) {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autorizado' }

  const totalAmount = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  )

  const { data: sale, error: saleError } = await supabase
    .from('product_sales')
    .insert({
      client_id: clientId || null,
      operator_id: user.id,
      total_amount: totalAmount,
      notes: notes || null,
    })
    .select()
    .single()

  if (saleError) return { error: saleError.message }

  const saleItems = items.map((item) => ({
    sale_id: sale.id,
    product_id: item.productId,
    quantity: item.quantity,
    unit_price: item.unitPrice,
  }))

  const { error: itemsError } = await supabase.from('product_sale_items').insert(saleItems)
  if (itemsError) return { error: itemsError.message }

  revalidatePath('/product-sales')
  revalidatePath('/products')
  return { success: true, saleId: sale.id }
}
