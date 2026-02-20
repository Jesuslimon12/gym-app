import { getTranslations } from 'next-intl/server'
import { getClients } from '@/lib/queries/clients'
import ClientsTable from '@/components/features/clients/ClientsTable'

export default async function ClientsPage({ params }) {
  const { locale } = await params
  const [clients, t] = await Promise.all([
    getClients(),
    getTranslations('clients'),
  ])

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">{t('title')}</h1>
      <ClientsTable clients={clients} locale={locale} />
    </div>
  )
}
