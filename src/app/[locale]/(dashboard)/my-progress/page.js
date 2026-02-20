import { getTranslations } from 'next-intl/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getClientExercisesLogged, getProgressByExercise } from '@/lib/queries/workoutLogs'
import ExerciseSelector from '@/components/features/my-progress/ExerciseSelector'
import ProgressChart from '@/components/features/my-progress/ProgressChart'

export default async function MyProgressPage({ params, searchParams }) {
  const { locale } = await params
  const { exercise: selectedExerciseId } = await searchParams

  const supabase = await getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [loggedExercises, t] = await Promise.all([
    getClientExercisesLogged(user.id),
    getTranslations('myProgress'),
  ])

  let progressData = []
  let selectedExercise = null
  if (selectedExerciseId) {
    progressData = await getProgressByExercise(user.id, selectedExerciseId)
    selectedExercise = loggedExercises.find((e) => e.id === selectedExerciseId) ?? null
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>

      {loggedExercises.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <p className="text-slate-500">{t('noExercises')}</p>
        </div>
      ) : (
        <div className="space-y-6">
          <ExerciseSelector
            exercises={loggedExercises}
            selectedId={selectedExerciseId ?? null}
            locale={locale}
          />

          {!selectedExerciseId && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
              <p className="text-slate-400">{t('selectExercise')}</p>
            </div>
          )}

          {selectedExerciseId && progressData.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
              <p className="text-slate-400">{t('noData')}</p>
            </div>
          )}

          {selectedExerciseId && progressData.length > 0 && (
            <ProgressChart
              data={progressData}
              exerciseName={selectedExercise?.name ?? ''}
              locale={locale}
            />
          )}
        </div>
      )}
    </div>
  )
}
