'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Button from '@/components/ui/Button'
import { Input, InputGroup } from '@/components/catalyst-ui-kit/input'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Plus, Search } from 'lucide-react'
import RegisterPaymentModal from './RegisterPaymentModal'

export default function PaymentsTable({ payments, plans, clients, locale }) {
  const t = useTranslations('payments')
  const tc = useTranslations('common')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)

  const filtered = payments.filter((p) => {
    if (!search) return true
    const q = search.toLowerCase()
    const clientName = `${p.profiles?.first_name ?? ''} ${p.profiles?.last_name ?? ''}`.toLowerCase()
    const planName = p.membership_plans?.name?.toLowerCase() ?? ''
    return clientName.includes(q) || planName.includes(q)
  })

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <InputGroup className="flex-1 max-w-sm">
          <Search data-slot="icon" className="h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar por cliente o plan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="h-4 w-4" />
          {t('new')}
        </Button>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>{t('client')}</Th>
            <Th>{t('plan')}</Th>
            <Th>{t('amount')}</Th>
            <Th>{t('startsAt')}</Th>
            <Th>{t('expiresAt')}</Th>
            <Th>{t('paidAt')}</Th>
          </tr>
        </Thead>
        <Tbody>
          {filtered.length === 0 ? (
            <Tr>
              <Td colSpan={6} className="text-center text-zinc-500 py-10">
                {search ? tc('noResults') : t('noPayments')}
              </Td>
            </Tr>
          ) : (
            filtered.map((payment) => (
              <Tr key={payment.id}>
                <Td>
                  <p className="font-medium text-zinc-800">
                    {payment.profiles?.first_name} {payment.profiles?.last_name}
                  </p>
                </Td>
                <Td className="text-zinc-600">{payment.membership_plans?.name ?? '—'}</Td>
                <Td className="font-semibold text-zinc-800">{formatCurrency(payment.amount_paid)}</Td>
                <Td className="text-zinc-600">{formatDate(payment.starts_at, locale)}</Td>
                <Td className="text-zinc-600">{formatDate(payment.expires_at, locale)}</Td>
                <Td className="text-zinc-600">{formatDate(payment.paid_at, locale)}</Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>

      <RegisterPaymentModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        plans={plans}
        clients={clients}
      />
    </div>
  )
}
