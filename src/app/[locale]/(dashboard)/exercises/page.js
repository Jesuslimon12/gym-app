import { getTranslations } from 'next-intl/server'
import { getExercises } from '@/lib/queries/exercises'
import ExercisesTable from '@/components/features/exercises/ExercisesTable'

export default async function ExercisesPage({ params }) {
  const { locale } = await params
  const [exercises, t] = await Promise.all([
    getExercises(),
    getTranslations('exercises'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <ExercisesTable exercises={exercises} locale={locale} />
    </div>
  )
}
