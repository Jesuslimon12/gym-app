'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function createProduct(formData) {
  const supabase = await getSupabaseServerClient()

  const { error } = await supabase.from('products').insert({
    name: formData.get('name'),
    description: formData.get('description') || null,
    price: parseFloat(formData.get('price')),
    stock: parseInt(formData.get('stock')) || 0,
    image_url: formData.get('imageUrl') || null,
  })

  if (error) return { error: error.message }
  revalidatePath('/products')
  return { success: true }
}

export async function updateProduct(id, formData) {
  const supabase = await getSupabaseServerClient()

  const { error } = await supabase.from('products').update({
    name: formData.get('name'),
    description: formData.get('description') || null,
    price: parseFloat(formData.get('price')),
    stock: parseInt(formData.get('stock')) || 0,
    image_url: formData.get('imageUrl') || null,
    is_active: formData.get('isActive') === 'true',
  }).eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/products')
  return { success: true }
}

export async function deleteProduct(id) {
  const supabase = await getSupabaseServerClient()
  const { error } = await supabase.from('products').update({ is_active: false }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/products')
  return { success: true }
}
