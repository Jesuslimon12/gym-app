import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function getExercises() {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('exercises')
    .select('id, name, muscle_group, description, video_url, created_at')
    .order('name')

  if (error) throw error
  return data ?? []
}

export async function getExerciseById(id) {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from('exercises')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}
