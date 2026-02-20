'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function createRoutine({ name, description, exercises }) {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autorizado' }

  const { data: routine, error } = await supabase
    .from('routines')
    .insert({ name, description: description || null, created_by: user.id })
    .select()
    .single()

  if (error) return { error: error.message }

  if (exercises?.length > 0) {
    const routineExercises = exercises.map((ex, index) => ({
      routine_id: routine.id,
      exercise_id: ex.exerciseId,
      sets: ex.sets,
      reps: ex.reps,
      rest_seconds: ex.restSeconds,
      sort_order: index,
      notes: ex.notes || null,
    }))

    const { error: exError } = await supabase.from('routine_exercises').insert(routineExercises)
    if (exError) return { error: exError.message }
  }

  revalidatePath('/routines')
  return { success: true, id: routine.id }
}

export async function updateRoutine(id, { name, description, exercises }) {
  const supabase = await getSupabaseServerClient()

  const { error } = await supabase
    .from('routines')
    .update({ name, description: description || null })
    .eq('id', id)

  if (error) return { error: error.message }

  // Replace all exercises
  await supabase.from('routine_exercises').delete().eq('routine_id', id)

  if (exercises?.length > 0) {
    const routineExercises = exercises.map((ex, index) => ({
      routine_id: id,
      exercise_id: ex.exerciseId,
      sets: ex.sets,
      reps: ex.reps,
      rest_seconds: ex.restSeconds,
      sort_order: index,
      notes: ex.notes || null,
    }))
    const { error: exError } = await supabase.from('routine_exercises').insert(routineExercises)
    if (exError) return { error: exError.message }
  }

  revalidatePath('/routines')
  revalidatePath(`/routines/${id}`)
  return { success: true }
}

export async function deleteRoutine(id) {
  const supabase = await getSupabaseServerClient()
  const { error } = await supabase.from('routines').update({ is_active: false }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/routines')
  return { success: true }
}
