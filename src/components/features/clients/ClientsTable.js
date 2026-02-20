'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { Input, InputGroup } from '@/components/catalyst-ui-kit/input'
import { formatDate } from '@/lib/utils'
import { UserPlus, Search, Eye } from 'lucide-react'
import CreateClientModal from './CreateClientModal'

export default function ClientsTable({ clients, locale }) {
  const t = useTranslations('clients')
  const tc = useTranslations('common')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)

  const filtered = clients.filter((c) => {
    const q = search.toLowerCase()
    return (
      c.first_name?.toLowerCase().includes(q) ||
      c.last_name?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q)
    )
  })

  function getMembershipBadge(client) {
    const mem = client.client_active_memberships?.[0]
    if (!mem) return <Badge variant="gray">{t('membershipNone')}</Badge>
    if (mem.is_active) {
      return (
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge variant="green">{t('membershipActive')}</Badge>
          <span className="text-xs text-zinc-500">
            {t('membershipExpires')} {formatDate(mem.expires_at, locale)}
          </span>
        </div>
      )
    }
    return <Badge variant="red">{t('membershipExpired')}</Badge>
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <InputGroup className="flex-1 max-w-sm">
          <Search data-slot="icon" className="h-4 w-4" />
          <Input
            type="text"
            placeholder={t('search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </InputGroup>
        <Button onClick={() => setShowModal(true)}>
          <UserPlus className="h-4 w-4" />
          {t('new')}
        </Button>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>{t('name')}</Th>
            <Th>{t('phone')}</Th>
            <Th>{t('membership')}</Th>
            <Th>{t('status')}</Th>
            <Th>{t('joinDate')}</Th>
            <Th></Th>
          </tr>
        </Thead>
        <Tbody>
          {filtered.length === 0 ? (
            <Tr>
              <Td colSpan={6} className="text-center text-zinc-500 py-10">
                {search ? tc('noResults') : t('noClients')}
              </Td>
            </Tr>
          ) : (
            filtered.map((client) => (
              <Tr key={client.id}>
                <Td>
                  <p className="font-medium text-zinc-800">
                    {client.first_name} {client.last_name}
                  </p>
                </Td>
                <Td className="text-zinc-600">{client.phone ?? '—'}</Td>
                <Td>{getMembershipBadge(client)}</Td>
                <Td>
                  <Badge variant={client.is_active ? 'green' : 'gray'}>
                    {client.is_active ? tc('active') : tc('inactive')}
                  </Badge>
                </Td>
                <Td className="text-zinc-600">
                  {formatDate(client.created_at, locale)}
                </Td>
                <Td>
                  <Link href={`/${locale}/clients/${client.id}`}>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>

      <CreateClientModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </div>
  )
}
