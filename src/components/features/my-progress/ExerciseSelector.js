'use client'
import { useTranslations } from 'next-intl'
import { useRouter, useParams } from 'next/navigation'

export default function ExerciseSelector({ exercises, selectedId, locale }) {
  const t = useTranslations('myProgress')
  const router = useRouter()
  const params = useParams()
  const loc = locale ?? params.locale ?? 'es'

  function handleChange(e) {
    const id = e.target.value
    if (id) {
      router.push(`/${loc}/my-progress?exercise=${id}`)
    } else {
      router.push(`/${loc}/my-progress`)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <select
        value={selectedId ?? ''}
        onChange={handleChange}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="">{t('selectExercise')}</option>
        {exercises.map((ex) => (
          <option key={ex.id} value={ex.id}>
            {ex.name}
          </option>
        ))}
      </select>
    </div>
  )
}
