'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'
import { Field, Label } from '@/components/catalyst-ui-kit/fieldset'
import { Textarea } from '@/components/catalyst-ui-kit/textarea'
import { Select } from '@/components/catalyst-ui-kit/select'
import { Input as CatalystInput } from '@/components/catalyst-ui-kit/input'
import { createRoutine, updateRoutine } from '@/lib/actions/routines'
import { Plus, Trash2, ChevronUp, ChevronDown } from 'lucide-react'

const exerciseSchema = z.object({
  exerciseId: z.string().min(1),
  sets: z.coerce.number().min(1),
  reps: z.coerce.number().min(1),
  restSeconds: z.coerce.number().min(0),
  notes: z.string().optional(),
})

const schema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  exercises: z.array(exerciseSchema),
})

export default function RoutineFormModal({ isOpen, onClose, routine, exercises }) {
  const t = useTranslations('routines')
  const tc = useTranslations('common')
  const router = useRouter()
  const isEdit = !!routine
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const defaultExercises = routine?.routine_exercises?.map((re) => ({
    exerciseId: re.exercises?.id ?? '',
    sets: re.sets ?? 3,
    reps: re.reps ?? 10,
    restSeconds: re.rest_seconds ?? 60,
    notes: re.notes ?? '',
  })) ?? []

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    values: {
      name: routine?.name ?? '',
      description: routine?.description ?? '',
      exercises: defaultExercises,
    },
  })

  const { fields, append, remove, swap } = useFieldArray({ control, name: 'exercises' })

  async function onSubmit(values) {
    setLoading(true)
    setError(null)
    const payload = {
      name: values.name,
      description: values.description || null,
      exercises: values.exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        sets: Number(ex.sets),
        reps: Number(ex.reps),
        restSeconds: Number(ex.restSeconds),
        notes: ex.notes || null,
      })),
    }
    const result = isEdit ? await updateRoutine(routine.id, payload) : await createRoutine(payload)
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
      <Button type="submit" form="routine-form" disabled={loading}>
        {loading ? tc('loading') : isEdit ? tc('save') : tc('create')}
      </Button>
    </>
  )

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={isEdit ? t('editTitle') : t('createTitle')} size="2xl" actions={actions}>
      <form id="routine-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {error && <Alert variant="error">{error}</Alert>}

        <Input
          label={t('name')}
          placeholder="Rutina de fuerza - Tren superior"
          error={errors.name?.message}
          {...register('name')}
        />

        <Field>
          <Label>{t('description')}</Label>
          <Textarea rows={2} placeholder="Descripción opcional..." resizable={false} {...register('description')} />
        </Field>

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-zinc-700">
              {t('exerciseCount')} ({fields.length})
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ exerciseId: '', sets: 3, reps: 10, restSeconds: 60, notes: '' })}
            >
              <Plus className="h-3.5 w-3.5" />
              {t('addExercise')}
            </Button>
          </div>

          {fields.length === 0 && (
            <p className="text-sm text-zinc-400 text-center py-4 border border-dashed border-zinc-200 rounded-lg">
              {t('noExercisesWarning')}
            </p>
          )}

          <div className="space-y-3">
            {fields.map((field, index) => (
              <div key={field.id} className="border border-zinc-200 rounded-lg p-3 bg-zinc-50">
                <div className="flex items-start gap-2">
                  <div className="flex flex-col gap-0.5 pt-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => index > 0 && swap(index, index - 1)}
                      disabled={index === 0}
                      className="p-0.5 rounded hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronUp className="h-3.5 w-3.5 text-zinc-500" />
                    </button>
                    <button
                      type="button"
                      onClick={() => index < fields.length - 1 && swap(index, index + 1)}
                      disabled={index === fields.length - 1}
                      className="p-0.5 rounded hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
                    </button>
                  </div>

                  <div className="flex-1 min-w-0">
                    <Select className="mb-2" {...register(`exercises.${index}.exerciseId`)}>
                      <option value="">{t('selectExercise')}</option>
                      {exercises.map((ex) => (
                        <option key={ex.id} value={ex.id}>{ex.name}</option>
                      ))}
                    </Select>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="flex flex-col gap-1">
                        <label className="text-xs text-zinc-500">{t('sets')}</label>
                        <CatalystInput type="number" min="1" {...register(`exercises.${index}.sets`)} />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-xs text-zinc-500">{t('reps')}</label>
                        <CatalystInput type="number" min="1" {...register(`exercises.${index}.reps`)} />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-xs text-zinc-500">{t('rest')}</label>
                        <CatalystInput type="number" min="0" {...register(`exercises.${index}.restSeconds`)} />
                      </div>
                    </div>

                    <CatalystInput
                      type="text"
                      placeholder={`${t('notes')} (opcional)`}
                      className="mt-2"
                      {...register(`exercises.${index}.notes`)}
                    />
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
            ))}
          </div>
        </div>
      </form>
    </Modal>
  )
}
