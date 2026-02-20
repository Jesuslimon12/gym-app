import { getTranslations } from 'next-intl/server'
import { getMembershipPlans } from '@/lib/queries/payments'
import PlansTable from '@/components/features/membership-plans/PlansTable'

export default async function MembershipPlansPage({ params }) {
  const { locale } = await params
  const [plans, t] = await Promise.all([
    getMembershipPlans({ activeOnly: false }),
    getTranslations('plans'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <PlansTable plans={plans} locale={locale} />
    </div>
  )
}
