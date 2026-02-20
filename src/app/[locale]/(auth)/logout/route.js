import { NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function POST(request) {
  const supabase = await getSupabaseServerClient()
  await supabase.auth.signOut()
  const url = new URL(request.url)
  const locale = url.pathname.split('/')[1] || 'es'
  return NextResponse.redirect(new URL(`/${locale}/login`, request.url))
}