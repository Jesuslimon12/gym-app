'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'
import { Field, Label } from '@/components/catalyst-ui-kit/fieldset'
import { Textarea } from '@/components/catalyst-ui-kit/textarea'
import { MEMBERSHIP_DURATIONS } from '@/lib/constants'
import { createMembershipPlan, updateMembershipPlan } from '@/lib/actions/membershipPlans'

const schema = z.object({
  name: z.string().min(1),
  durationType: z.string().min(1),
  price: z.string().min(1),
  description: z.string().optional(),
  isActive: z.string().optional(),
})

export default function PlanFormModal({ isOpen, onClose, plan }) {
  const t = useTranslations('plans')
  const tc = useTranslations('common')
  const router = useRouter()
  const isEdit = !!plan
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    values: {
      name: plan?.name ?? '',
      durationType: plan?.duration_type ?? '1_month',
      price: plan?.price?.toString() ?? '',
      description: plan?.description ?? '',
      isActive: plan ? String(plan.is_active) : 'true',
    },
  })

  async function onSubmit(values) {
    setLoading(true)
    setError(null)
    const fd = new FormData()
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined) fd.append(k, v)
    })
    const result = isEdit
      ? await updateMembershipPlan(plan.id, fd)
      : await createMembershipPlan(fd)
    setLoading(false)
    if (result?.error) { setError(result.error); return }
    reset()
    onClose()
    router.refresh()
  }

  function handleClose() { reset(); setError(null); onClose() }

  const actions = (
    <>
      <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
        {tc('cancel')}
      </Button>
      <Button type="submit" form="plan-form" disabled={loading}>
        {loading ? tc('loading') : isEdit ? tc('save') : tc('create')}
      </Button>
    </>
  )

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={isEdit ? t('editTitle') : t('createTitle')} actions={actions}>
      <form id="plan-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <Input
          label={t('name')}
          placeholder="Plan Mensual"
          error={errors.name?.message}
          {...register('name')}
        />

        <Select label={t('duration')} error={errors.durationType?.message} {...register('durationType')}>
          {MEMBERSHIP_DURATIONS.map((d) => (
            <option key={d.value} value={d.value}>{t(`duration_${d.value}`)}</option>
          ))}
        </Select>

        <Input
          label={t('price')}
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          error={errors.price?.message}
          {...register('price')}
        />

        <Field>
          <Label>{t('description')}</Label>
          <Textarea
            rows={3}
            placeholder="Descripción opcional del plan..."
            resizable={false}
            {...register('description')}
          />
        </Field>

        {isEdit && (
          <Select label={t('status')} {...register('isActive')}>
            <option value="true">{tc('active')}</option>
            <option value="false">{tc('inactive')}</option>
          </Select>
        )}
      </form>
    </Modal>
  )
}
