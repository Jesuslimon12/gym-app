'use client'
import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Alert from '@/components/ui/Alert'
import { Divider } from '@/components/catalyst-ui-kit/divider'
import { Zap } from 'lucide-react'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export default function LoginForm() {
  const t = useTranslations('auth')
  const router = useRouter()
  const params = useParams()
  const locale = params.locale || 'es'
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data) {
    setLoading(true)
    setError(null)
    const supabase = getSupabaseBrowserClient()
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })
    if (authError) {
      setError(t('loginError'))
      setLoading(false)
      return
    }
    router.push(`/${locale}`)
    router.refresh()
  }

  return (
    <div className="bg-white rounded-2xl shadow-xs ring-1 ring-zinc-950/5 p-8">
      <div className="flex flex-col items-center mb-6">
        <div className="h-12 w-12 bg-blue-600 rounded-xl flex items-center justify-center mb-3">
          <Zap className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-900">GymApp</h1>
        <p className="text-zinc-500 text-sm mt-1">{t('welcome')}</p>
      </div>

      <Divider className="mb-6" />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <Input
          label={t('email')}
          type="email"
          placeholder="admin@gym.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label={t('password')}
          type="password"
          placeholder="********"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" className="w-full justify-center" disabled={loading}>
          {loading ? 'Cargando...' : t('login')}
        </Button>
      </form>
    </div>
  )
}
