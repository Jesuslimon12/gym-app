import { redirect } from 'next/navigation'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import AppSidebar from '@/components/layout/Sidebar'
import Topbar from '@/components/layout/Topbar'
import { SidebarLayout } from '@/components/catalyst-ui-kit/sidebar-layout'

export default async function DashboardLayout({ children, params }) {
  const { locale } = await params
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect(`/${locale}/login`)

  const sidebar = <AppSidebar role={profile.role} locale={locale} />
  const navbar = <Topbar profile={profile} locale={locale} />

  return (
    <SidebarLayout sidebar={sidebar} navbar={navbar}>
      {children}
    </SidebarLayout>
  )
}
