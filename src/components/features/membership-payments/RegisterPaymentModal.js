'use client'
import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'
import { Field, Label } from '@/components/catalyst-ui-kit/fieldset'
import { Textarea } from '@/components/catalyst-ui-kit/textarea'
import { createMembershipPayment } from '@/lib/actions/membershipPayments'

const schema = z.object({
  clientId: z.string().min(1),
  planId: z.string().min(1),
  amountPaid: z.string().min(1),
  startsAt: z.string().min(1),
  notes: z.string().optional(),
})

export default function RegisterPaymentModal({ isOpen, onClose, plans, clients }) {
  const t = useTranslations('payments')
  const tc = useTranslations('common')
  const router = useRouter()
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const today = format(new Date(), 'yyyy-MM-dd')

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { clientId: '', planId: '', amountPaid: '', startsAt: today, notes: '' },
  })

  const selectedPlanId = watch('planId')

  useEffect(() => {
    if (selectedPlanId) {
      const plan = plans.find((p) => p.id === selectedPlanId)
      if (plan) setValue('amountPaid', plan.price.toString())
    }
  }, [selectedPlanId, plans, setValue])

  async function onSubmit(values) {
    setLoading(true)
    setError(null)
    const fd = new FormData()
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined && v !== '') fd.append(k, v)
    })
    const result = await createMembershipPayment(fd)
    setLoading(false)
    if (result?.error) { setError(result.error); return }
    reset({ clientId: '', planId: '', amountPaid: '', startsAt: today, notes: '' })
    onClose()
    router.refresh()
  }

  function handleClose() {
    reset({ clientId: '', planId: '', amountPaid: '', startsAt: today, notes: '' })
    setError(null)
    onClose()
  }

  const actions = (
    <>
      <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
        {tc('cancel')}
      </Button>
      <Button type="submit" form="payment-form" disabled={loading}>
        {loading ? tc('loading') : t('new')}
      </Button>
    </>
  )

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t('createTitle')} actions={actions}>
      <form id="payment-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <Select label={t('client')} error={errors.clientId?.message} {...register('clientId')}>
          <option value="">{t('selectClient')}</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>
          ))}
        </Select>

        <Select label={t('plan')} error={errors.planId?.message} {...register('planId')}>
          <option value="">{t('selectPlan')}</option>
          {plans.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </Select>

        <Input
          label={t('amount')}
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          error={errors.amountPaid?.message}
          {...register('amountPaid')}
        />

        <Input
          label={t('startsAt')}
          type="date"
          error={errors.startsAt?.message}
          {...register('startsAt')}
        />

        <Field>
          <Label>{t('notes')}</Label>
          <Textarea
            rows={3}
            placeholder="Notas opcionales..."
            resizable={false}
            {...register('notes')}
          />
        </Field>
      </form>
    </Modal>
  )
}
