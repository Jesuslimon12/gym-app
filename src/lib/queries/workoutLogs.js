import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function getProgressByExercise(clientId, exerciseId) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from('workout_logs')
    .select(`
      id, logged_at,
      workout_sets(set_number, reps_done, weight_kg),
      routine_exercises!inner(exercise_id)
    `)
    .eq('client_id', clientId)
    .eq('routine_exercises.exercise_id', exerciseId)
    .order('logged_at', { ascending: true })

  if (error) throw error

  return (data ?? []).map((log) => ({
    date: log.logged_at,
    maxWeight: Math.max(...(log.workout_sets?.map((s) => s.weight_kg ?? 0) ?? [0])),
    totalReps: (log.workout_sets ?? []).reduce((sum, s) => sum + s.reps_done, 0),
  }))
}

export async function getMyProgress(exerciseId) {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []
  return getProgressByExercise(user.id, exerciseId)
}

export async function getClientExercisesLogged(clientId) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('workout_logs')
    .select(`
      routine_exercises!inner(
        exercises(id, name, muscle_group)
      )
    `)
    .eq('client_id', clientId)

  if (error) throw error

  const exercisesMap = new Map()
  ;(data ?? []).forEach((log) => {
    const ex = log.routine_exercises?.exercises
    if (ex && !exercisesMap.has(ex.id)) {
      exercisesMap.set(ex.id, ex)
    }
  })

  return Array.from(exercisesMap.values())
}
