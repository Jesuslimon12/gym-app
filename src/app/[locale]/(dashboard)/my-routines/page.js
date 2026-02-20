import { getTranslations } from 'next-intl/server'
import { getMyRoutines } from '@/lib/queries/routines'
import MyRoutinesList from '@/components/features/my-routines/MyRoutinesList'

export default async function MyRoutinesPage({ params }) {
  const { locale } = await params
  const [assignments, t] = await Promise.all([
    getMyRoutines(),
    getTranslations('myRoutines'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      {assignments.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <p className="text-slate-500">{t('noRoutines')}</p>
        </div>
      ) : (
        <MyRoutinesList assignments={assignments} locale={locale} />
      )}
    </div>
  )
}
