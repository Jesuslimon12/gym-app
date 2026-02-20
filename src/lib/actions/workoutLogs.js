'use server'
import { revalidatePath } from 'next/cache'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function logWorkout({ clientRoutineId, routineExerciseId, sets }) {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autorizado' }

  const { data: log, error: logError } = await supabase
    .from('workout_logs')
    .insert({
      client_id: user.id,
      client_routine_id: clientRoutineId,
      routine_exercise_id: routineExerciseId,
    })
    .select()
    .single()

  if (logError) return { error: logError.message }

  const setsData = sets.map((s, i) => ({
    workout_log_id: log.id,
    set_number: i + 1,
    reps_done: s.repsDone,
    weight_kg: s.weightKg ?? null,
  }))

  const { error: setsError } = await supabase.from('workout_sets').insert(setsData)
  if (setsError) return { error: setsError.message }

  revalidatePath('/my-routines')
  revalidatePath('/my-progress')
  return { success: true, logId: log.id }
}
