'use server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function signOut(locale = 'es') {
  const supabase = await getSupabaseServerClient()
  await supabase.auth.signOut()
  redirect(`/${locale}/login`)
}
