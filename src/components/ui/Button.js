import { Button as CatalystButton } from '@/components/catalyst-ui-kit/button'

const variantMap = {
  primary: { color: 'blue' },
  secondary: { outline: true },
  danger: { color: 'red' },
  ghost: { plain: true },
  outline: { outline: true },
}

export default function Button({ variant = 'primary', size, className, children, ...props }) {
  const { color, outline, plain } = variantMap[variant] ?? variantMap.primary
  return (
    <CatalystButton
      color={color}
      outline={outline}
      plain={plain}
      className={className}
      {...props}
    >
      {children}
    </CatalystButton>
  )
}
