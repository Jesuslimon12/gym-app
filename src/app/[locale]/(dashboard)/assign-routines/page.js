import { getTranslations } from 'next-intl/server'
import { getAllAssignedRoutines, getRoutines } from '@/lib/queries/routines'
import { getClients } from '@/lib/queries/clients'
import AssignRoutinesTable from '@/components/features/assign-routines/AssignRoutinesTable'

export default async function AssignRoutinesPage({ params }) {
  const { locale } = await params
  const [assignments, routines, clients, t] = await Promise.all([
    getAllAssignedRoutines(),
    getRoutines(),
    getClients(),
    getTranslations('assignRoutines'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <AssignRoutinesTable
        assignments={assignments}
        routines={routines}
        clients={clients}
        locale={locale}
      />
    </div>
  )
}
