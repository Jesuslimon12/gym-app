import { AlertCircle, CheckCircle, Info, XCircle } from 'lucide-react'
import clsx from 'clsx'

const variants = {
  success: { className: 'bg-green-50 border-green-200 text-green-800', Icon: CheckCircle },
  error: { className: 'bg-red-50 border-red-200 text-red-800', Icon: XCircle },
  warning: { className: 'bg-yellow-50 border-yellow-200 text-yellow-800', Icon: AlertCircle },
  info: { className: 'bg-blue-50 border-blue-200 text-blue-800', Icon: Info },
}

export default function Alert({ children, variant = 'info', className }) {
  const { className: variantClass, Icon } = variants[variant]
  return (
    <div className={clsx('flex gap-3 rounded-lg border p-4 text-sm', variantClass, className)}>
      <Icon className="h-5 w-5 shrink-0 mt-0.5" />
      <div>{children}</div>
    </div>
  )
}
