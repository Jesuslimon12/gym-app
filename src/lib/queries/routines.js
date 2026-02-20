import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function getRoutines() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('routines')
    .select(`
      id, name, description, is_active, created_at,
      routine_exercises(count)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getRoutineById(id) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('routines')
    .select(`
      id, name, description, is_active, created_at,
      routine_exercises(
        id, sets, reps, rest_seconds, sort_order, notes,
        exercises(id, name, muscle_group)
      )
    `)
    .eq('id', id)
    .single()

  if (error) throw error
  if (data?.routine_exercises) {
    data.routine_exercises.sort((a, b) => a.sort_order - b.sort_order)
  }
  return data
}

export async function getClientRoutines(clientId) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('client_routines')
    .select(`
      id, assigned_at, is_active, notes,
      routines(id, name, description,
        routine_exercises(
          id, sets, reps, rest_seconds, sort_order, notes,
          exercises(id, name, muscle_group)
        )
      )
    `)
    .eq('client_id', clientId)
    .eq('is_active', true)
    .order('assigned_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getAllAssignedRoutines() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('client_routines')
    .select(`
      id, assigned_at, is_active, notes,
      profiles!client_routines_client_id_fkey(first_name, last_name),
      routines(id, name)
    `)
    .eq('is_active', true)
    .order('assigned_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getRoutinesWithExercises() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('routines')
    .select(`
      id, name, description, is_active, created_at,
      routine_exercises(
        id, sets, reps, rest_seconds, sort_order, notes,
        exercises(id, name, muscle_group)
      )
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) throw error
  if (data) {
    data.forEach((r) => {
      r.routine_exercises?.sort((a, b) => a.sort_order - b.sort_order)
    })
  }
  return data ?? []
}

export async function getMyRoutines() {
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []
  return getClientRoutines(user.id)
}
