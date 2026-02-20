import clsx from 'clsx'

export default function Card({ children, className, ...props }) {
  return (
    <div
      className={clsx(
        'bg-white rounded-xl shadow-xs border border-zinc-950/5 p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
