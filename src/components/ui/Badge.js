import { Badge as CatalystBadge } from '@/components/catalyst-ui-kit/badge'

const colorMap = {
  green: 'green',
  red: 'red',
  yellow: 'yellow',
  blue: 'blue',
  gray: 'zinc',
  purple: 'purple',
}

export default function Badge({ variant = 'gray', children, className }) {
  return (
    <CatalystBadge color={colorMap[variant] ?? 'zinc'} className={className}>
      {children}
    </CatalystBadge>
  )
}
