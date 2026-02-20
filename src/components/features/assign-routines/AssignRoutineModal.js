'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'
import { Field, Label } from '@/components/catalyst-ui-kit/fieldset'
import { Textarea } from '@/components/catalyst-ui-kit/textarea'
import { assignRoutine } from '@/lib/actions/assignRoutines'

const schema = z.object({
  clientId: z.string().min(1),
  routineId: z.string().min(1),
  notes: z.string().optional(),
})

export default function AssignRoutineModal({ isOpen, onClose, routines, clients }) {
  const t = useTranslations('assignRoutines')
  const tc = useTranslations('common')
  const router = useRouter()
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { clientId: '', routineId: '', notes: '' },
  })

  async function onSubmit(values) {
    setLoading(true)
    setError(null)
    const fd = new FormData()
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined && v !== '') fd.append(k, v)
    })
    const result = await assignRoutine(fd)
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
      <Button type="submit" form="assign-routine-form" disabled={loading}>
        {loading ? tc('loading') : t('new')}
      </Button>
    </>
  )

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t('createTitle')} actions={actions}>
      <form id="assign-routine-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <Select label={t('client')} error={errors.clientId?.message} {...register('clientId')}>
          <option value="">{t('selectClient')}</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>
          ))}
        </Select>

        <Select label={t('routine')} error={errors.routineId?.message} {...register('routineId')}>
          <option value="">{t('selectRoutine')}</option>
          {routines.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </Select>

        <Field>
          <Label>{t('notes')}</Label>
          <Textarea
            rows={3}
            placeholder="Indicaciones para el cliente..."
            resizable={false}
            {...register('notes')}
          />
        </Field>
      </form>
    </Modal>
  )
}
