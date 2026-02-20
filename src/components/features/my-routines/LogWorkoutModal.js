'use client'
import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'
import { Input as CatalystInput } from '@/components/catalyst-ui-kit/input'
import { logWorkout } from '@/lib/actions/workoutLogs'
import { CheckCircle } from 'lucide-react'

export default function LogWorkoutModal({ isOpen, onClose, clientRoutineId, routineExercise }) {
  const t = useTranslations('myRoutines')
  const tc = useTranslations('common')
  const router = useRouter()
  const [sets, setSets] = useState([])
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const targetSets = routineExercise?.sets ?? 3
  const targetReps = routineExercise?.reps ?? 10
  const exerciseName = routineExercise?.exercises?.name ?? ''

  useEffect(() => {
    if (isOpen) {
      setSets(
        Array.from({ length: targetSets }, () => ({
          repsDone: String(targetReps),
          weightKg: '',
        }))
      )
      setError(null)
      setSuccess(false)
    }
  }, [isOpen, targetSets, targetReps])

  function updateSet(index, field, value) {
    setSets((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const result = await logWorkout({
      clientRoutineId,
      routineExerciseId: routineExercise?.id,
      sets: sets.map((s) => ({
        repsDone: parseInt(s.repsDone) || 0,
        weightKg: s.weightKg !== '' ? parseFloat(s.weightKg) : null,
      })),
    })
    setLoading(false)
    if (result?.error) { setError(result.error); return }
    setSuccess(true)
    router.refresh()
    setTimeout(() => { setSuccess(false); onClose() }, 1200)
  }

  const actions = !success ? (
    <>
      <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
        {tc('cancel')}
      </Button>
      <Button type="submit" form="log-workout-form" disabled={loading}>
        {loading ? tc('loading') : t('logWorkout')}
      </Button>
    </>
  ) : null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('logTitle')} actions={actions}>
      {success ? (
        <div className="flex flex-col items-center py-8 gap-3">
          <CheckCircle className="h-12 w-12 text-green-500" />
          <p className="font-semibold text-zinc-800">{t('logSuccess')}</p>
        </div>
      ) : (
        <form id="log-workout-form" onSubmit={handleSubmit} className="space-y-4">
          <p className="font-semibold text-zinc-800 text-base">{exerciseName}</p>
          <p className="text-sm text-zinc-500">
            Objetivo: {targetSets} {t('sets')} × {targetReps} {t('reps')}
          </p>

          {error && <Alert variant="error">{error}</Alert>}

          <div className="space-y-3">
            {sets.map((s, i) => (
              <div key={i} className="flex items-center gap-3 bg-zinc-50 rounded-lg p-3">
                <span className="text-sm font-medium text-zinc-500 w-16 shrink-0">
                  {t('set')} {i + 1}
                </span>
                <div className="flex-1 flex gap-3">
                  <div className="flex flex-col gap-1 flex-1">
                    <label className="text-xs text-zinc-500">{t('repsDone')}</label>
                    <CatalystInput
                      type="number"
                      min="0"
                      value={s.repsDone}
                      onChange={(e) => updateSet(i, 'repsDone', e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1 flex-1">
                    <label className="text-xs text-zinc-500">
                      {t('weight')} <span className="text-zinc-400">({t('weightOptional')})</span>
                    </label>
                    <CatalystInput
                      type="number"
                      min="0"
                      step="0.5"
                      value={s.weightKg}
                      placeholder="0"
                      onChange={(e) => updateSet(i, 'weightKg', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </form>
      )}
    </Modal>
  )
}
