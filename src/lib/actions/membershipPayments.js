'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { addDays, format } from 'date-fns'

export async function createMembershipPayment(formData) {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autorizado' }

  const planId = formData.get('planId')
  const startsAt = formData.get('startsAt') || format(new Date(), 'yyyy-MM-dd')

  const { data: plan } = await supabase
    .from('membership_plans')
    .select('duration_days')
    .eq('id', planId)
    .single()

  if (!plan) return { error: 'Plan no encontrado' }

  const expiresAt = format(addDays(new Date(startsAt), plan.duration_days), 'yyyy-MM-dd')

  const { error } = await supabase.from('membership_payments').insert({
    client_id: formData.get('clientId'),
    plan_id: planId,
    operator_id: user.id,
    amount_paid: parseFloat(formData.get('amountPaid')),
    starts_at: startsAt,
    expires_at: expiresAt,
    notes: formData.get('notes') || null,
  })

  if (error) return { error: error.message }
  revalidatePath('/membership-payments')
  revalidatePath('/clients')
  return { success: true }
}
