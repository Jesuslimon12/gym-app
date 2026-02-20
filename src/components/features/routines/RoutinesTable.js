'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'
import { Plus, Pencil, PowerOff } from 'lucide-react'
import RoutineFormModal from './RoutineFormModal'
import { deleteRoutine } from '@/lib/actions/routines'

export default function RoutinesTable({ routines, exercises, locale }) {
  const t = useTranslations('routines')
  const tc = useTranslations('common')
  const router = useRouter()
  const [createOpen, setCreateOpen] = useState(false)
  const [editRoutine, setEditRoutine] = useState(null)

  async function handleDeactivate(id) {
    await deleteRoutine(id)
    router.refresh()
  }

  return (
    <div>
      <div className="flex justify-end mb-6">
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          {t('new')}
        </Button>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>{t('name')}</Th>
            <Th>{t('description')}</Th>
            <Th>{t('exerciseCount')}</Th>
            <Th>Creada</Th>
            <Th></Th>
          </tr>
        </Thead>
        <Tbody>
          {routines.length === 0 ? (
            <Tr>
              <Td colSpan={5} className="text-center text-zinc-500 py-10">
                {t('noRoutines')}
              </Td>
            </Tr>
          ) : (
            routines.map((routine) => (
              <Tr key={routine.id}>
                <Td>
                  <p className="font-medium text-zinc-800">{routine.name}</p>
                </Td>
                <Td className="text-zinc-500 max-w-xs truncate">
                  {routine.description ?? '—'}
                </Td>
                <Td>
                  <Badge variant="blue">
                    {routine.routine_exercises?.length ?? 0}
                  </Badge>
                </Td>
                <Td className="text-zinc-600">
                  {formatDate(routine.created_at, locale)}
                </Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditRoutine(routine)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeactivate(routine.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <PowerOff className="h-4 w-4" />
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>

      <RoutineFormModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        exercises={exercises}
      />
      <RoutineFormModal
        isOpen={!!editRoutine}
        onClose={() => setEditRoutine(null)}
        routine={editRoutine}
        exercises={exercises}
      />
    </div>
  )
}
