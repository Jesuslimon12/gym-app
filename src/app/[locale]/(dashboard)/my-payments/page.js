import { getTranslations } from 'next-intl/server'
import { getMyMembershipPayments } from '@/lib/queries/payments'
import { formatDate, formatCurrency } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'

export default async function MyPaymentsPage({ params }) {
  const { locale } = await params
  const [payments, t] = await Promise.all([
    getMyMembershipPayments(),
    getTranslations('myPayments'),
  ])

  const today = new Date().toISOString().split('T')[0]

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <Table>
          <Thead>
            <tr>
              <Th>{t('plan')}</Th>
              <Th>{t('amount')}</Th>
              <Th>{t('startsAt')}</Th>
              <Th>{t('expiresAt')}</Th>
              <Th>Estado</Th>
              <Th>{t('paidAt')}</Th>
            </tr>
          </Thead>
          <Tbody>
            {payments.length === 0 ? (
              <Tr>
                <Td colSpan={6} className="text-center text-slate-500 py-10">
                  {t('noPayments')}
                </Td>
              </Tr>
            ) : (
              payments.map((payment) => {
                const isActive = payment.expires_at >= today
                return (
                  <Tr key={payment.id}>
                    <Td>
                      <p className="font-medium text-slate-800">
                        {payment.membership_plans?.name ?? '—'}
                      </p>
                    </Td>
                    <Td className="font-semibold text-slate-800">
                      {formatCurrency(payment.amount_paid)}
                    </Td>
                    <Td className="text-slate-600">
                      {formatDate(payment.starts_at, locale)}
                    </Td>
                    <Td className="text-slate-600">
                      {formatDate(payment.expires_at, locale)}
                    </Td>
                    <Td>
                      <Badge variant={isActive ? 'green' : 'gray'}>
                        {isActive ? t('statusActive') : t('statusExpired')}
                      </Badge>
                    </Td>
                    <Td className="text-slate-600">
                      {formatDate(payment.paid_at, locale)}
                    </Td>
                  </Tr>
                )
              })
            )}
          </Tbody>
        </Table>
      </div>
    </div>
  )
}
