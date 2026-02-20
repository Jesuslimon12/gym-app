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
import { MUSCLE_GROUPS } from '@/lib/constants'
import { createExercise, updateExercise } from '@/lib/actions/exercises'

const schema = z.object({
  name: z.string().min(1),
  muscleGroup: z.string().min(1),
  description: z.string().optional(),
  videoUrl: z.string().url().optional().or(z.literal('')),
})

export default function ExerciseFormModal({ isOpen, onClose, exercise }) {
  const t = useTranslations('exercises')
  const tc = useTranslations('common')
  const router = useRouter()
  const isEdit = !!exercise
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    values: {
      name: exercise?.name ?? '',
      muscleGroup: exercise?.muscle_group ?? 'chest',
      description: exercise?.description ?? '',
      videoUrl: exercise?.video_url ?? '',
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
      ? await updateExercise(exercise.id, fd)
      : await createExercise(fd)
    setLoading(false)
    if (result?.error) { setError(result.error); return }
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
      <Button type="submit" form="exercise-form" disabled={loading}>
        {loading ? tc('loading') : isEdit ? tc('save') : tc('create')}
      </Button>
    </>
  )

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={isEdit ? t('editTitle') : t('createTitle')} actions={actions}>
      <form id="exercise-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <Input
          label={t('name')}
          placeholder="Press de Banca"
          error={errors.name?.message}
          {...register('name')}
        />

        <Select label={t('muscleGroup')} error={errors.muscleGroup?.message} {...register('muscleGroup')}>
          {MUSCLE_GROUPS.map((mg) => (
            <option key={mg} value={mg}>{t(`mg_${mg}`)}</option>
          ))}
        </Select>

        <Field>
          <Label>{t('description')}</Label>
          <Textarea
            rows={3}
            placeholder="Descripción del ejercicio..."
            resizable={false}
            {...register('description')}
          />
        </Field>

        <Input
          label={t('videoUrl')}
          type="url"
          placeholder="https://youtube.com/..."
          error={errors.videoUrl?.message}
          {...register('videoUrl')}
        />
      </form>
    </Modal>
  )
}
