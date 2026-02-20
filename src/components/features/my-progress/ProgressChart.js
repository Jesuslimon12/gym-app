'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { formatDate } from '@/lib/utils'
import Button from '@/components/ui/Button'

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-md px-3 py-2 text-sm">
      <p className="text-slate-500 mb-1">{label}</p>
      <p className="font-semibold text-blue-600">
        {payload[0].value} {unit}
      </p>
    </div>
  )
}

export default function ProgressChart({ data, exerciseName, locale }) {
  const t = useTranslations('myProgress')
  const hasWeight = data.some((d) => d.maxWeight > 0)
  const [view, setView] = useState(hasWeight ? 'weight' : 'reps')

  const chartData = data.map((d) => ({
    date: formatDate(d.date, locale, 'dd/MM'),
    maxWeight: Number(d.maxWeight) || 0,
    totalReps: Number(d.totalReps) || 0,
  }))

  const isWeight = view === 'weight'
  const dataKey = isWeight ? 'maxWeight' : 'totalReps'
  const unit = isWeight ? 'kg' : 'reps'
  const label = isWeight ? t('maxWeight') : t('totalReps')

  const values = chartData.map((d) => d[dataKey])
  const maxVal = Math.max(...values)
  const minVal = Math.min(...values)

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">{exerciseName}</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            {data.length} {t('sessions')}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          {hasWeight && (
            <Button
              size="sm"
              variant={isWeight ? 'primary' : 'outline'}
              onClick={() => setView('weight')}
            >
              {t('viewWeight')}
            </Button>
          )}
          <Button
            size="sm"
            variant={!isWeight ? 'primary' : 'outline'}
            onClick={() => setView('reps')}
          >
            {t('viewReps')}
          </Button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Actual', value: values.at(-1) ?? 0 },
          { label: 'Máximo', value: maxVal },
          { label: 'Mínimo', value: minVal },
        ].map(({ label: lbl, value }) => (
          <div key={lbl} className="bg-slate-50 rounded-lg p-3 text-center">
            <p className="text-xs text-slate-500 mb-1">{lbl}</p>
            <p className="text-xl font-bold text-slate-800">
              {value} <span className="text-sm font-normal text-slate-500">{unit}</span>
            </p>
          </div>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke="#2563eb"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#1d4ed8' }}
          />
        </LineChart>
      </ResponsiveContainer>

      <p className="text-xs text-center text-slate-400 mt-3">{label}</p>
    </div>
  )
}
