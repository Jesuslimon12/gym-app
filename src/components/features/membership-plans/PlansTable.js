'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import { Plus, Pencil, PowerOff } from 'lucide-react'
import PlanFormModal from './PlanFormModal'
import { deleteMembershipPlan } from '@/lib/actions/membershipPlans'

export default function PlansTable({ plans, locale }) {
  const t = useTranslations('plans')
  const tc = useTranslations('common')
  const router = useRouter()
  const [createOpen, setCreateOpen] = useState(false)
  const [editPlan, setEditPlan] = useState(null)

  async function handleDeactivate(id) {
    await deleteMembershipPlan(id)
    router.refresh()
  }

  return (
    <div>
      <div className="flex justify-end mb-6">
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          {t('new')}
        </Button>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>{t('name')}</Th>
            <Th>{t('duration')}</Th>
            <Th>{t('price')}</Th>
            <Th>{t('description')}</Th>
            <Th>{t('status')}</Th>
            <Th></Th>
          </tr>
        </Thead>
        <Tbody>
          {plans.length === 0 ? (
            <Tr>
              <Td colSpan={6} className="text-center text-zinc-500 py-10">
                {t('noPlans')}
              </Td>
            </Tr>
          ) : (
            plans.map((plan) => (
              <Tr key={plan.id}>
                <Td>
                  <p className="font-medium text-zinc-800">{plan.name}</p>
                </Td>
                <Td className="text-zinc-600">{t(`duration_${plan.duration_type}`)}</Td>
                <Td className="font-semibold text-zinc-800">{formatCurrency(plan.price)}</Td>
                <Td className="text-zinc-500 max-w-xs truncate">{plan.description ?? '—'}</Td>
                <Td>
                  <Badge variant={plan.is_active ? 'green' : 'gray'}>
                    {plan.is_active ? tc('active') : tc('inactive')}
                  </Badge>
                </Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditPlan(plan)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {plan.is_active && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeactivate(plan.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <PowerOff className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>

      <PlanFormModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      <PlanFormModal isOpen={!!editPlan} onClose={() => setEditPlan(null)} plan={editPlan} />
    </div>
  )
}
