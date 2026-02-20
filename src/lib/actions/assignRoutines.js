'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function assignRoutine(formData) {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autorizado' }

  const { error } = await supabase.from('client_routines').insert({
    client_id: formData.get('clientId'),
    routine_id: formData.get('routineId'),
    assigned_by: user.id,
    notes: formData.get('notes') || null,
  })

  if (error) return { error: error.message }
  revalidatePath('/assign-routines')
  revalidatePath('/clients')
  return { success: true }
}

export async function deactivateClientRoutine(id) {
  const supabase = await getSupabaseServerClient()
  const { error } = await supabase
    .from('client_routines')
    .update({ is_active: false })
    .eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/assign-routines')
  return { success: true }
}
