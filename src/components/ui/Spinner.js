import clsx from 'clsx'

export default function Spinner({ className, size = 'md' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' }
  return (
    <div
      className={clsx(
        'animate-spin rounded-full border-2 border-zinc-200 border-t-blue-600',
        sizes[size],
        className
      )}
    />
  )
}
