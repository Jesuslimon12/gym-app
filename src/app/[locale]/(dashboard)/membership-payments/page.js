import { getTranslations } from 'next-intl/server'
import { getMembershipPayments, getMembershipPlans } from '@/lib/queries/payments'
import { getClients } from '@/lib/queries/clients'
import PaymentsTable from '@/components/features/membership-payments/PaymentsTable'

export default async function MembershipPaymentsPage({ params }) {
  const { locale } = await params
  const [payments, plans, clients, t] = await Promise.all([
    getMembershipPayments(),
    getMembershipPlans({ activeOnly: true }),
    getClients(),
    getTranslations('payments'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <PaymentsTable
        payments={payments}
        plans={plans}
        clients={clients}
        locale={locale}
      />
    </div>
  )
}
