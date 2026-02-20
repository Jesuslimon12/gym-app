'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { createClient } from '@supabase/supabase-js'

export async function createClient_action(formData) {
  const data = {
    email: formData.get('email'),
    password: formData.get('password'),
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    phone: formData.get('phone') || null,
    birthDate: formData.get('birthDate') || null,
  }

  // Use service role to create auth user
  const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
  })

  if (authError) return { error: authError.message }

  const { error: profileError } = await adminClient.from('profiles').insert({
    id: authData.user.id,
    role: 'client',
    first_name: data.firstName,
    last_name: data.lastName,
    phone: data.phone,
    birth_date: data.birthDate,
  })

  if (profileError) return { error: profileError.message }

  revalidatePath('/clients')
  return { success: true, id: authData.user.id }
}

export async function updateClient(id, formData) {
  const supabase = await getSupabaseServerClient()
  const updates = {
    first_name: formData.get('firstName'),
    last_name: formData.get('lastName'),
    phone: formData.get('phone') || null,
    birth_date: formData.get('birthDate') || null,
    is_active: formData.get('isActive') === 'true',
  }

  const { error } = await supabase.from('profiles').update(updates).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath(`/clients/${id}`)
  revalidatePath('/clients')
  return { success: true }
}
