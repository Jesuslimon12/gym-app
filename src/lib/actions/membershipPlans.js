'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { MEMBERSHIP_DURATIONS } from '@/lib/constants'

export async function createMembershipPlan(formData) {
  const supabase = await getSupabaseServerClient()
  const durationType = formData.get('durationType')
  const duration = MEMBERSHIP_DURATIONS.find((d) => d.value === durationType)

  const { error } = await supabase.from('membership_plans').insert({
    name: formData.get('name'),
    duration_type: durationType,
    duration_days: duration?.days ?? 30,
    price: parseFloat(formData.get('price')),
    description: formData.get('description') || null,
  })

  if (error) return { error: error.message }
  revalidatePath('/membership-plans')
  return { success: true }
}

export async function updateMembershipPlan(id, formData) {
  const supabase = await getSupabaseServerClient()
  const durationType = formData.get('durationType')
  const duration = MEMBERSHIP_DURATIONS.find((d) => d.value === durationType)

  const { error } = await supabase.from('membership_plans').update({
    name: formData.get('name'),
    duration_type: durationType,
    duration_days: duration?.days ?? 30,
    price: parseFloat(formData.get('price')),
    description: formData.get('description') || null,
    is_active: formData.get('isActive') === 'true',
  }).eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/membership-plans')
  return { success: true }
}

export async function deleteMembershipPlan(id) {
  const supabase = await getSupabaseServerClient()
  const { error } = await supabase.from('membership_plans').update({ is_active: false }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/membership-plans')
  return { success: true }
}
