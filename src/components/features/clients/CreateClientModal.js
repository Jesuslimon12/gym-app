'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'
import { createClient_action } from '@/lib/actions/clients'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  birthDate: z.string().optional(),
})

export default function CreateClientModal({ isOpen, onClose }) {
  const t = useTranslations('clients')
  const tc = useTranslations('common')
  const router = useRouter()
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  async function onSubmit(values) {
    setLoading(true)
    setError(null)
    const fd = new FormData()
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined && v !== '') fd.append(k, v)
    })
    const result = await createClient_action(fd)
    setLoading(false)
    if (result?.error) {
      setError(result.error)
      return
    }
    reset()
    onClose()
    router.refresh()
  }

  function handleClose() {
    reset()
    setError(null)
    onClose()
  }

  const actions = (
    <>
      <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
        {tc('cancel')}
      </Button>
      <Button type="submit" form="create-client-form" disabled={loading}>
        {loading ? tc('loading') : tc('create')}
      </Button>
    </>
  )

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t('createTitle')} actions={actions}>
      <form id="create-client-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <div className="grid grid-cols-2 gap-4">
          <Input
            label={t('firstName')}
            placeholder="Juan"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label={t('lastName')}
            placeholder="García"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label={t('email')}
          type="email"
          placeholder="juan@email.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label={t('password')}
          type="password"
          placeholder="Mínimo 6 caracteres"
          error={errors.password?.message}
          {...register('password')}
        />

        <Input
          label={t('phone')}
          placeholder="+52 555 000 0000"
          error={errors.phone?.message}
          {...register('phone')}
        />

        <Input
          label={t('birthDate')}
          type="date"
          error={errors.birthDate?.message}
          {...register('birthDate')}
        />
      </form>
    </Modal>
  )
}
