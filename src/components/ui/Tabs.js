'use client'
import { useState } from 'react'
import clsx from 'clsx'
import { Divider } from '@/components/catalyst-ui-kit/divider'

export default function Tabs({ tabs, defaultTab }) {
  const [active, setActive] = useState(defaultTab || tabs[0]?.key)
  const current = tabs.find((t) => t.key === active)

  return (
    <div>
      <div className="flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className={clsx(
              'px-4 py-2 text-sm font-medium rounded-t-lg transition-colors',
              active === tab.key
                ? 'bg-white border border-b-white border-zinc-950/10 text-blue-600 -mb-px'
                : 'text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <Divider className="mb-0" />
      <div className="bg-white border border-t-0 border-zinc-950/10 rounded-b-xl p-6">
        {current?.content}
      </div>
    </div>
  )
}
