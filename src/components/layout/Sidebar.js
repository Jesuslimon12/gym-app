'use client'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { NAV_ITEMS } from '@/lib/constants'
import {
  Sidebar,
  SidebarHeader,
  SidebarBody,
  SidebarSection,
  SidebarItem,
  SidebarLabel,
} from '@/components/catalyst-ui-kit/sidebar'
import {
  LayoutDashboard, Users, CreditCard, Dumbbell, ClipboardList,
  UserPlus, Package, ShoppingCart, Activity, TrendingUp, Receipt,
  Zap,
} from 'lucide-react'

const ICONS = {
  dashboard: LayoutDashboard,
  clients: Users,
  membership_plans: CreditCard,
  membership_payments: Receipt,
  exercises: Dumbbell,
  routines: ClipboardList,
  assign_routines: UserPlus,
  products: Package,
  product_sales: ShoppingCart,
  my_routines: Activity,
  my_progress: TrendingUp,
  my_payments: CreditCard,
}

export default function AppSidebar({ role, locale }) {
  const t = useTranslations('nav')
  const pathname = usePathname()
  const items = NAV_ITEMS.filter((item) => item.roles.includes(role))

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1">
          <Zap className="h-5 w-5 text-blue-500" />
          <span className="text-base font-bold text-zinc-950 dark:text-white">GymApp</span>
        </div>
      </SidebarHeader>
      <SidebarBody>
        <SidebarSection>
          {items.map((item) => {
            const href = `/${locale}${item.href === '/' ? '' : item.href}`
            const isActive = pathname === href || (item.href !== '/' && pathname.startsWith(href))
            const Icon = ICONS[item.key] || LayoutDashboard
            return (
              <SidebarItem key={item.key} href={href} current={isActive}>
                <Icon data-slot="icon" />
                <SidebarLabel>{t(item.key)}</SidebarLabel>
              </SidebarItem>
            )
          })}
        </SidebarSection>
      </SidebarBody>
    </Sidebar>
  )
}
