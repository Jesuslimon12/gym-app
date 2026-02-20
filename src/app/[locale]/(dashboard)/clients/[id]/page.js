import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { getClientById, getClientEmail } from '@/lib/queries/clients'
import { formatDate } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import { ChevronLeft } from 'lucide-react'
import EditClientModal from '@/components/features/clients/EditClientModal'

export default async function ClientDetailPage({ params }) {
  const { locale, id } = await params
  const [client, t, tc] = await Promise.all([
    getClientById(id).catch(() => null),
    getTranslations('clients'),
    getTranslations('common'),
  ])

  if (!client) notFound()

  const email = await getClientEmail(id)
  const membership = client.client_active_memberships?.[0]

  return (
    <div>
      <div className="mb-6">
        <Link
          href={`/${locale}/clients`}
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-4"
        >
          <ChevronLeft className="h-4 w-4" />
          {t('backToList')}
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800">
            {client.first_name} {client.last_name}
          </h1>
          <EditClientModal client={client} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
            {t('personalInfo')}
          </h2>
          <dl className="space-y-4">
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">{t('name')}</dt>
              <dd className="text-sm font-medium text-slate-800">
                {client.first_name} {client.last_name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">{t('email')}</dt>
              <dd className="text-sm text-slate-800">{email ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">{t('phone')}</dt>
              <dd className="text-sm text-slate-800">{client.phone ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">{t('birthDate')}</dt>
              <dd className="text-sm text-slate-800">
                {formatDate(client.birth_date, locale) || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">{t('status')}</dt>
              <dd className="mt-0.5">
                <Badge variant={client.is_active ? 'green' : 'gray'}>
                  {client.is_active ? tc('active') : tc('inactive')}
                </Badge>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-0.5">{t('joinDate')}</dt>
              <dd className="text-sm text-slate-800">
                {formatDate(client.created_at, locale)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
            {t('membership')}
          </h2>
          {!membership ? (
            <Badge variant="gray">{t('membershipNone')}</Badge>
          ) : membership.is_active ? (
            <div className="space-y-2">
              <Badge variant="green">{t('membershipActive')}</Badge>
              <p className="text-sm text-slate-600">
                {t('membershipExpires')} {formatDate(membership.expires_at, locale)}
              </p>
            </div>
          ) : (
            <Badge variant="red">{t('membershipExpired')}</Badge>
          )}
        </div>
      </div>
    </div>
  )
}
