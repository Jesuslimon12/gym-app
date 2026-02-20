'use client'
import { useRouter, usePathname } from 'next/navigation'
import { locales } from '@/i18n/request'

export default function LanguageSwitcher({ locale }) {
  const router = useRouter()
  const pathname = usePathname()

  function switchLocale(newLocale) {
    const segments = pathname.split('/')
    segments[1] = newLocale
    router.push(segments.join('/'))
  }

  return (
    <div className="flex items-center gap-1">
      {locales.map((l) => (
        <button
          key={l}
          onClick={() => switchLocale(l)}
          className={`px-2 py-1 text-xs font-medium rounded transition-colors ${
            l === locale
              ? 'bg-blue-100 text-blue-700'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
