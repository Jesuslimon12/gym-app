'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function createExercise(formData) {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase.from('exercises').insert({
    name: formData.get('name'),
    muscle_group: formData.get('muscleGroup'),
    description: formData.get('description') || null,
    video_url: formData.get('videoUrl') || null,
    created_by: user?.id,
  })

  if (error) return { error: error.message }
  revalidatePath('/exercises')
  return { success: true }
}

export async function updateExercise(id, formData) {
  const supabase = await getSupabaseServerClient()

  const { error } = await supabase.from('exercises').update({
    name: formData.get('name'),
    muscle_group: formData.get('muscleGroup'),
    description: formData.get('description') || null,
    video_url: formData.get('videoUrl') || null,
  }).eq('id', id)

  if (error) return { error: error.message }
  revalidatePath('/exercises')
  return { success: true }
}

export async function deleteExercise(id) {
  const supabase = await getSupabaseServerClient()
  const { error } = await supabase.from('exercises').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/exercises')
  return { success: true }
}
