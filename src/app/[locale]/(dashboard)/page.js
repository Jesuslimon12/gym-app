import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { format, addDays, startOfMonth, differenceInDays, parseISO } from 'date-fns'
import { es, enUS } from 'date-fns/locale'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { formatCurrency, formatDate } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import {
  Users, UserCheck, TrendingUp, ShoppingBag,
  Activity, Package, Clock, AlertTriangle, ArrowRight,
} from 'lucide-react'

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, iconBg, sub, href, locale }) {
  const inner = (
    <div className="bg-white rounded-xl p-5 shadow-xs ring-1 ring-zinc-950/5 flex items-start gap-4 hover:shadow-sm transition-shadow">
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon className="h-5 w-5 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-zinc-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-zinc-800 mt-0.5 leading-none">{value}</p>
        {sub !== undefined && (
          <p className="text-xs text-zinc-400 mt-1">{sub}</p>
        )}
      </div>
    </div>
  )
  if (href) return <Link href={href}>{inner}</Link>
  return inner
}

// ─── Section card wrapper ─────────────────────────────────────────────────────
function SectionCard({ title, href, hrefLabel, children }) {
  return (
    <div className="bg-white rounded-xl shadow-xs ring-1 ring-zinc-950/5 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-950/5">
        <h2 className="text-sm font-semibold text-zinc-700">{title}</h2>
        {href && (
          <Link
            href={href}
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
          >
            {hrefLabel}
            <ArrowRight className="h-3 w-3" />
          </Link>
        )}
      </div>
      {children}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function DashboardPage({ params }) {
  const { locale } = await params
  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, first_name')
    .eq('id', user.id)
    .single()

  if (!profile) redirect(`/${locale}/login`)
  if (profile.role === 'client') redirect(`/${locale}/my-routines`)

  const t = await getTranslations('dashboard')

  const today = format(new Date(), 'yyyy-MM-dd')
  const in7Days = format(addDays(new Date(), 7), 'yyyy-MM-dd')
  const firstOfMonth = format(startOfMonth(new Date()), 'yyyy-MM-dd')

  const [
    { count: totalClients },
    { count: activeMembers },
    { count: routineCount },
    { count: outOfStockCount },
    { count: expiringCount },
    { data: revenueRows },
    { data: salesRows },
    { data: expiringSoon },
    { data: recentClients },
  ] = await Promise.all([
    supabase.from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'client'),

    supabase.from('client_active_memberships')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true),

    supabase.from('routines')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true),

    supabase.from('products')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)
      .eq('stock', 0),

    supabase.from('membership_payments')
      .select('*', { count: 'exact', head: true })
      .gte('expires_at', today)
      .lte('expires_at', in7Days),

    supabase.from('membership_payments')
      .select('amount_paid')
      .gte('paid_at', firstOfMonth),

    supabase.from('product_sales')
      .select('total_amount')
      .gte('sold_at', firstOfMonth),

    supabase.from('membership_payments')
      .select(`
        client_id, expires_at,
        profiles!membership_payments_client_id_fkey(first_name, last_name)
      `)
      .gte('expires_at', today)
      .lte('expires_at', in7Days)
      .order('expires_at', { ascending: true })
      .limit(5),

    supabase.from('profiles')
      .select('id, first_name, last_name, created_at')
      .eq('role', 'client')
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  const monthlyRevenue = (revenueRows ?? []).reduce((s, r) => s + Number(r.amount_paid), 0)
  const monthlySales = (salesRows ?? []).reduce((s, r) => s + Number(r.total_amount), 0)

  // Deduplicate expiring by client_id (keep earliest expiry per client)
  const seen = new Set()
  const uniqueExpiring = (expiringSoon ?? []).filter((e) => {
    if (seen.has(e.client_id)) return false
    seen.add(e.client_id)
    return true
  })

  const stats = [
    {
      icon: Users,
      label: t('totalClients'),
      value: totalClients ?? 0,
      iconBg: 'bg-blue-600',
      href: `/${locale}/clients`,
    },
    {
      icon: UserCheck,
      label: t('activeMembers'),
      value: activeMembers ?? 0,
      iconBg: 'bg-green-600',
      sub: `${totalClients ? Math.round(((activeMembers ?? 0) / totalClients) * 100) : 0}% del total`,
    },
    {
      icon: TrendingUp,
      label: t('monthlyRevenue'),
      value: formatCurrency(monthlyRevenue),
      iconBg: 'bg-violet-600',
      href: `/${locale}/membership-payments`,
    },
    {
      icon: ShoppingBag,
      label: t('monthlySales'),
      value: formatCurrency(monthlySales),
      iconBg: 'bg-amber-500',
      href: `/${locale}/product-sales`,
    },
    {
      icon: Activity,
      label: t('activeRoutines'),
      value: routineCount ?? 0,
      iconBg: 'bg-cyan-600',
      href: `/${locale}/routines`,
    },
    {
      icon: Clock,
      label: t('expiringMemberships'),
      value: expiringCount ?? 0,
      iconBg: (expiringCount ?? 0) > 0 ? 'bg-orange-500' : 'bg-zinc-400',
      href: `/${locale}/membership-payments`,
    },
    {
      icon: Package,
      label: t('outOfStock'),
      value: outOfStockCount ?? 0,
      iconBg: (outOfStockCount ?? 0) > 0 ? 'bg-red-500' : 'bg-zinc-400',
      href: `/${locale}/products`,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">{t('title')}</h1>
        <p className="text-zinc-500 text-sm mt-1">
          Hola, {profile.first_name} — {format(new Date(), 'EEEE d MMMM yyyy', { locale: locale === 'es' ? es : enUS })}
        </p>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <StatCard key={i} {...s} locale={locale} />
        ))}
      </div>

      {/* Lists row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent clients */}
        <SectionCard
          title={t('recentClients')}
          href={`/${locale}/clients`}
          hrefLabel={t('viewAll')}
        >
          {!recentClients?.length ? (
            <p className="px-6 py-8 text-sm text-zinc-400 text-center">{t('noRecentClients')}</p>
          ) : (
            <ul className="divide-y divide-zinc-950/5">
              {recentClients.map((client) => (
                <li key={client.id}>
                  <Link
                    href={`/${locale}/clients/${client.id}`}
                    className="flex items-center justify-between px-6 py-3 hover:bg-zinc-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-blue-600">
                          {client.first_name?.[0]}{client.last_name?.[0]}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-zinc-800">
                        {client.first_name} {client.last_name}
                      </span>
                    </div>
                    <span className="text-xs text-zinc-400">
                      {formatDate(client.created_at, locale)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        {/* Expiring memberships */}
        <SectionCard
          title={t('expiringSoon')}
          href={`/${locale}/membership-payments`}
          hrefLabel={t('viewAll')}
        >
          {!uniqueExpiring.length ? (
            <p className="px-6 py-8 text-sm text-zinc-400 text-center">{t('noExpiring')}</p>
          ) : (
            <ul className="divide-y divide-zinc-950/5">
              {uniqueExpiring.map((item, i) => {
                const daysLeft = differenceInDays(parseISO(item.expires_at), new Date())
                const isToday = daysLeft === 0
                const urgent = daysLeft <= 2
                return (
                  <li key={i} className="flex items-center justify-between px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${urgent ? 'bg-red-100' : 'bg-orange-100'}`}>
                        <AlertTriangle className={`h-3.5 w-3.5 ${urgent ? 'text-red-500' : 'text-orange-500'}`} />
                      </div>
                      <span className="text-sm font-medium text-zinc-800">
                        {item.profiles?.first_name} {item.profiles?.last_name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400">
                        {formatDate(item.expires_at, locale)}
                      </span>
                      <Badge variant={isToday ? 'red' : urgent ? 'yellow' : 'gray'}>
                        {isToday ? t('today') : `${daysLeft} ${t('daysLeft')}`}
                      </Badge>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
