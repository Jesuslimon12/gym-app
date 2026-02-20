'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'
import { Field, Label } from '@/components/catalyst-ui-kit/fieldset'
import { Textarea } from '@/components/catalyst-ui-kit/textarea'
import { Select as CatalystSelect } from '@/components/catalyst-ui-kit/select'
import { Input as CatalystInput } from '@/components/catalyst-ui-kit/input'
import { formatCurrency } from '@/lib/utils'
import { createProductSale } from '@/lib/actions/productSales'
import { Plus, Trash2 } from 'lucide-react'

const itemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().min(1),
  unitPrice: z.coerce.number().min(0),
})

const schema = z.object({
  clientId: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(itemSchema).min(1),
})

export default function SaleFormModal({ isOpen, onClose, products, clients }) {
  const t = useTranslations('sales')
  const tc = useTranslations('common')
  const router = useRouter()
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, watch, setValue, control } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { clientId: '', notes: '', items: [] },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const items = watch('items')
  const total = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  )

  function handleProductChange(index, productId) {
    const product = products.find((p) => p.id === productId)
    if (product) setValue(`items.${index}.unitPrice`, product.price)
  }

  async function onSubmit(values) {
    setLoading(true)
    setError(null)
    const payload = {
      clientId: values.clientId || null,
      notes: values.notes || null,
      items: values.items.map((item) => ({
        productId: item.productId,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      })),
    }
    const result = await createProductSale(payload)
    setLoading(false)
    if (result?.error) { setError(result.error); return }
    reset({ clientId: '', notes: '', items: [] })
    onClose()
    router.refresh()
  }

  function handleClose() {
    reset({ clientId: '', notes: '', items: [] })
    setError(null)
    onClose()
  }

  const actions = (
    <>
      <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
        {tc('cancel')}
      </Button>
      <Button type="submit" form="sale-form" disabled={loading || fields.length === 0}>
        {loading ? tc('loading') : t('new')}
      </Button>
    </>
  )

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t('createTitle')} size="2xl" actions={actions}>
      <form id="sale-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <Select label={t('client')} {...register('clientId')}>
          <option value="">{t('noClient')}</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>
          ))}
        </Select>

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-zinc-700">
              {t('items')} ({fields.length})
            </p>
            <Button type="button" variant="outline" onClick={() => append({ productId: '', quantity: 1, unitPrice: 0 })}>
              <Plus className="h-3.5 w-3.5" />
              {t('addItem')}
            </Button>
          </div>

          {fields.length === 0 && (
            <p className="text-sm text-zinc-400 text-center py-4 border border-dashed border-zinc-200 rounded-lg">
              {t('noItemsWarning')}
            </p>
          )}

          <div className="space-y-2">
            {fields.map((field, index) => {
              const qty = watch(`items.${index}.quantity`) || 0
              const price = watch(`items.${index}.unitPrice`) || 0
              const subtotal = Number(qty) * Number(price)
              const { onChange: rhfOnChange, ...productRest } = register(`items.${index}.productId`)

              return (
                <div key={field.id} className="border border-zinc-200 rounded-lg p-3 bg-zinc-50">
                  <div className="flex items-start gap-2">
                    <div className="flex-1 space-y-2">
                      <CatalystSelect
                        {...productRest}
                        onChange={(e) => { rhfOnChange(e); handleProductChange(index, e.target.value) }}
                      >
                        <option value="">{t('selectProduct')}</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatCurrency(p.price)}) — Stock: {p.stock}
                          </option>
                        ))}
                      </CatalystSelect>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="flex flex-col gap-1">
                          <label className="text-xs text-zinc-500">{t('quantity')}</label>
                          <CatalystInput type="number" min="1" {...register(`items.${index}.quantity`)} />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-xs text-zinc-500">{t('unitPrice')}</label>
                          <CatalystInput type="number" min="0" step="0.01" {...register(`items.${index}.unitPrice`)} />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-xs text-zinc-500">{t('subtotal')}</label>
                          <p className="py-1.5 text-sm font-semibold text-zinc-700">{formatCurrency(subtotal)}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {fields.length > 0 && (
          <div className="flex justify-end">
            <p className="text-base font-bold text-zinc-800">
              {t('total')}: {formatCurrency(total)}
            </p>
          </div>
        )}

        <Field>
          <Label>{t('notes')}</Label>
          <Textarea rows={2} placeholder="Notas opcionales..." resizable={false} {...register('notes')} />
        </Field>
      </form>
    </Modal>
  )
}
