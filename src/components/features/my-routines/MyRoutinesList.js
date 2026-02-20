'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { Dumbbell, ClipboardCheck } from 'lucide-react'
import LogWorkoutModal from './LogWorkoutModal'

const MUSCLE_BADGE_COLORS = {
  chest: 'blue', back: 'purple', shoulders: 'blue', biceps: 'green',
  triceps: 'green', forearms: 'green', abs: 'yellow', quadriceps: 'red',
  hamstrings: 'red', glutes: 'red', calves: 'red', full_body: 'purple', cardio: 'yellow',
}

export default function MyRoutinesList({ assignments, locale }) {
  const t = useTranslations('myRoutines')
  const te = useTranslations('exercises')
  const [logTarget, setLogTarget] = useState(null)

  return (
    <div className="space-y-6">
      {assignments.map((assignment) => {
        const routine = assignment.routines
        if (!routine) return null
        const exercises = [...(routine.routine_exercises ?? [])].sort(
          (a, b) => a.sort_order - b.sort_order
        )

        return (
          <div
            key={assignment.id}
            className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden"
          >
            {/* Routine header */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800">{routine.name}</h2>
                  {routine.description && (
                    <p className="text-sm text-slate-500 mt-0.5">{routine.description}</p>
                  )}
                </div>
                <span className="text-xs text-slate-400 shrink-0 pt-1">
                  {t('assignedOn')} {formatDate(assignment.assigned_at, locale)}
                </span>
              </div>
              {assignment.notes && (
                <p className="mt-2 text-sm text-blue-700 bg-blue-50 rounded-lg px-3 py-2 border border-blue-100">
                  {assignment.notes}
                </p>
              )}
            </div>

            {/* Exercises */}
            <div className="divide-y divide-slate-100">
              {exercises.length === 0 ? (
                <p className="px-6 py-4 text-sm text-slate-400">Sin ejercicios.</p>
              ) : (
                exercises.map((re) => (
                  <div
                    key={re.id}
                    className="px-6 py-4 flex items-center gap-4"
                  >
                    <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                      <Dumbbell className="h-4 w-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-slate-800">{re.exercises?.name}</p>
                        {re.exercises?.muscle_group && (
                          <Badge variant={MUSCLE_BADGE_COLORS[re.exercises.muscle_group] ?? 'gray'}>
                            {te(`mg_${re.exercises.muscle_group}`)}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {re.sets} {t('sets')} × {re.reps} {t('reps')} · {re.rest_seconds}{t('rest')}
                      </p>
                      {re.notes && (
                        <p className="text-xs text-slate-400 mt-0.5 italic">{re.notes}</p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setLogTarget({
                          clientRoutineId: assignment.id,
                          routineExercise: re,
                        })
                      }
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      {t('logWorkout')}
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        )
      })}

      <LogWorkoutModal
        isOpen={!!logTarget}
        onClose={() => setLogTarget(null)}
        clientRoutineId={logTarget?.clientRoutineId}
        routineExercise={logTarget?.routineExercise}
      />
    </div>
  )
}
