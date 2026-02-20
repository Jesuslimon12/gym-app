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
import { createProduct, updateProduct } from '@/lib/actions/products'

const schema = z.object({
  name: z.string().min(1),
  price: z.string().min(1),
  stock: z.string(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  isActive: z.string().optional(),
})

export default function ProductFormModal({ isOpen, onClose, product }) {
  const t = useTranslations('products')
  const tc = useTranslations('common')
  const router = useRouter()
  const isEdit = !!product
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    values: {
      name: product?.name ?? '',
      price: product?.price?.toString() ?? '',
      stock: product?.stock?.toString() ?? '0',
      description: product?.description ?? '',
      imageUrl: product?.image_url ?? '',
      isActive: product ? String(product.is_active) : 'true',
    },
  })

  async function onSubmit(values) {
    setLoading(true)
    setError(null)
    const fd = new FormData()
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined) fd.append(k, v)
    })
    const result = isEdit ? await updateProduct(product.id, fd) : await createProduct(fd)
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
      <Button type="submit" form="product-form" disabled={loading}>
        {loading ? tc('loading') : isEdit ? tc('save') : tc('create')}
      </Button>
    </>
  )

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={isEdit ? t('editTitle') : t('createTitle')} actions={actions}>
      <form id="product-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <Input label={t('name')} placeholder="Proteína Whey" error={errors.name?.message} {...register('name')} />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label={t('price')}
            type="number" step="0.01" min="0" placeholder="0.00"
            error={errors.price?.message}
            {...register('price')}
          />
          <Input
            label={t('stock')}
            type="number" min="0" placeholder="0"
            error={errors.stock?.message}
            {...register('stock')}
          />
        </div>

        <Field>
          <Label>{t('description')}</Label>
          <Textarea rows={3} placeholder="Descripción del producto..." resizable={false} {...register('description')} />
        </Field>

        <Input
          label={t('imageUrl')}
          type="url" placeholder="https://..."
          error={errors.imageUrl?.message}
          {...register('imageUrl')}
        />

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
