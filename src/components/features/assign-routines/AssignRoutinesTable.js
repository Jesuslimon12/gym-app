'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Button from '@/components/ui/Button'
import { Input, InputGroup } from '@/components/catalyst-ui-kit/input'
import { formatDate } from '@/lib/utils'
import { UserPlus, PowerOff, Search } from 'lucide-react'
import AssignRoutineModal from './AssignRoutineModal'
import { deactivateClientRoutine } from '@/lib/actions/assignRoutines'

export default function AssignRoutinesTable({ assignments, routines, clients, locale }) {
  const t = useTranslations('assignRoutines')
  const tc = useTranslations('common')
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)

  const filtered = assignments.filter((a) => {
    if (!search) return true
    const q = search.toLowerCase()
    const clientName = `${a.profiles?.first_name ?? ''} ${a.profiles?.last_name ?? ''}`.toLowerCase()
    const routineName = a.routines?.name?.toLowerCase() ?? ''
    return clientName.includes(q) || routineName.includes(q)
  })

  async function handleDeactivate(id) {
    await deactivateClientRoutine(id)
    router.refresh()
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <InputGroup className="flex-1 max-w-sm">
          <Search data-slot="icon" className="h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar por cliente o rutina..."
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
            <Th>{t('client')}</Th>
            <Th>{t('routine')}</Th>
            <Th>{t('assignedAt')}</Th>
            <Th>{t('notes')}</Th>
            <Th></Th>
          </tr>
        </Thead>
        <Tbody>
          {filtered.length === 0 ? (
            <Tr>
              <Td colSpan={5} className="text-center text-zinc-500 py-10">
                {search ? tc('noResults') : t('noAssignments')}
              </Td>
            </Tr>
          ) : (
            filtered.map((assignment) => (
              <Tr key={assignment.id}>
                <Td>
                  <p className="font-medium text-zinc-800">
                    {assignment.profiles?.first_name} {assignment.profiles?.last_name}
                  </p>
                </Td>
                <Td className="text-zinc-600">{assignment.routines?.name ?? '—'}</Td>
                <Td className="text-zinc-600">{formatDate(assignment.assigned_at, locale)}</Td>
                <Td className="text-zinc-500 max-w-xs truncate">{assignment.notes ?? '—'}</Td>
                <Td>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeactivate(assignment.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <PowerOff className="h-4 w-4" />
                    {t('deactivate')}
                  </Button>
                </Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>

      <AssignRoutineModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        routines={routines}
        clients={clients}
      />
    </div>
  )
}
