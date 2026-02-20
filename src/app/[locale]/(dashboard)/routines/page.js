import { getTranslations } from 'next-intl/server'
import { getRoutinesWithExercises } from '@/lib/queries/routines'
import { getExercises } from '@/lib/queries/exercises'
import RoutinesTable from '@/components/features/routines/RoutinesTable'

export default async function RoutinesPage({ params }) {
  const { locale } = await params
  const [routines, exercises, t] = await Promise.all([
    getRoutinesWithExercises(),
    getExercises(),
    getTranslations('routines'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <RoutinesTable routines={routines} exercises={exercises} locale={locale} />
    </div>
  )
}
