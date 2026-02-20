'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Table, Thead, Th, Tbody, Tr, Td } from '@/components/ui/Table'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { Input, InputGroup } from '@/components/catalyst-ui-kit/input'
import { Select } from '@/components/catalyst-ui-kit/select'
import { MUSCLE_GROUPS } from '@/lib/constants'
import { Plus, Pencil, Trash2, Search, ExternalLink } from 'lucide-react'
import ExerciseFormModal from './ExerciseFormModal'
import { deleteExercise } from '@/lib/actions/exercises'

const MUSCLE_BADGE_COLORS = {
  chest: 'blue', back: 'purple', shoulders: 'blue', biceps: 'green',
  triceps: 'green', forearms: 'green', abs: 'yellow', quadriceps: 'red',
  hamstrings: 'red', glutes: 'red', calves: 'red', full_body: 'purple', cardio: 'yellow',
}

export default function ExercisesTable({ exercises }) {
  const t = useTranslations('exercises')
  const tc = useTranslations('common')
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [muscleFilter, setMuscleFilter] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editExercise, setEditExercise] = useState(null)

  const filtered = exercises.filter((ex) => {
    const matchesSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase())
    const matchesMuscle = !muscleFilter || ex.muscle_group === muscleFilter
    return matchesSearch && matchesMuscle
  })

  async function handleDelete(id) {
    await deleteExercise(id)
    router.refresh()
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <InputGroup className="flex-1 max-w-sm">
            <Search data-slot="icon" className="h-4 w-4" />
            <Input
              type="text"
              placeholder="Buscar ejercicio..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>
          <Select
            value={muscleFilter}
            onChange={(e) => setMuscleFilter(e.target.value)}
          >
            <option value="">{t('allGroups')}</option>
            {MUSCLE_GROUPS.map((mg) => (
              <option key={mg} value={mg}>{t(`mg_${mg}`)}</option>
            ))}
          </Select>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" />
          {t('new')}
        </Button>
      </div>

      <Table>
        <Thead>
          <tr>
            <Th>{t('name')}</Th>
            <Th>{t('muscleGroup')}</Th>
            <Th>{t('description')}</Th>
            <Th>{t('videoUrl')}</Th>
            <Th></Th>
          </tr>
        </Thead>
        <Tbody>
          {filtered.length === 0 ? (
            <Tr>
              <Td colSpan={5} className="text-center text-zinc-500 py-10">
                {search || muscleFilter ? tc('noResults') : t('noExercises')}
              </Td>
            </Tr>
          ) : (
            filtered.map((ex) => (
              <Tr key={ex.id}>
                <Td>
                  <p className="font-medium text-zinc-800">{ex.name}</p>
                </Td>
                <Td>
                  <Badge variant={MUSCLE_BADGE_COLORS[ex.muscle_group] ?? 'gray'}>
                    {t(`mg_${ex.muscle_group}`)}
                  </Badge>
                </Td>
                <Td className="text-zinc-500 max-w-xs truncate">
                  {ex.description ?? '—'}
                </Td>
                <Td>
                  {ex.video_url ? (
                    <a
                      href={ex.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 hover:underline text-sm"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Video
                    </a>
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setEditExercise(ex)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(ex.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))
          )}
        </Tbody>
      </Table>

      <ExerciseFormModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      <ExerciseFormModal
        isOpen={!!editExercise}
        onClose={() => setEditExercise(null)}
        exercise={editExercise}
      />
    </div>
  )
}
