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
import { updateClient } from '@/lib/actions/clients'
import { Pencil } from 'lucide-react'

const schema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  birthDate: z.string().optional(),
  isActive: z.string(),
})

export default function EditClientModal({ client }) {
  const t = useTranslations('clients')
  const tc = useTranslations('common')
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: client.first_name ?? '',
      lastName: client.last_name ?? '',
      phone: client.phone ?? '',
      birthDate: client.birth_date ?? '',
      isActive: String(client.is_active),
    },
  })

  async function onSubmit(values) {
    setLoading(true)
    setError(null)
    const fd = new FormData()
    Object.entries(values).forEach(([k, v]) => fd.append(k, v ?? ''))
    const result = await updateClient(client.id, fd)
    setLoading(false)
    if (result?.error) {
      setError(result.error)
      return
    }
    setIsOpen(false)
    router.refresh()
  }

  const actions = (
    <>
      <Button type="button" variant="secondary" onClick={() => setIsOpen(false)} disabled={loading}>
        {tc('cancel')}
      </Button>
      <Button type="submit" form="edit-client-form" disabled={loading}>
        {loading ? tc('loading') : tc('save')}
      </Button>
    </>
  )

  return (
    <>
      <Button onClick={() => setIsOpen(true)} variant="outline">
        <Pencil className="h-4 w-4" />
        {tc('edit')}
      </Button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={t('editTitle')} actions={actions}>
        <form id="edit-client-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && <Alert variant="error">{error}</Alert>}

          <div className="grid grid-cols-2 gap-4">
            <Input label={t('firstName')} error={errors.firstName?.message} {...register('firstName')} />
            <Input label={t('lastName')} error={errors.lastName?.message} {...register('lastName')} />
          </div>

          <Input label={t('phone')} error={errors.phone?.message} {...register('phone')} />

          <Input label={t('birthDate')} type="date" error={errors.birthDate?.message} {...register('birthDate')} />

          <Select label={t('status')} {...register('isActive')}>
            <option value="true">{tc('active')}</option>
            <option value="false">{tc('inactive')}</option>
          </Select>
        </form>
      </Modal>
    </>
  )
}
