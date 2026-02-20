import { forwardRef } from 'react'
import { Field, Label, ErrorMessage } from '@/components/catalyst-ui-kit/fieldset'
import { Input as CatalystInput } from '@/components/catalyst-ui-kit/input'

const Input = forwardRef(function Input({ label, error, id, className, ...props }, ref) {
  if (label) {
    return (
      <Field>
        <Label htmlFor={id}>{label}</Label>
        <CatalystInput id={id} ref={ref} invalid={!!error} className={className} {...props} />
        {error && <ErrorMessage>{error}</ErrorMessage>}
      </Field>
    )
  }
  return (
    <CatalystInput id={id} ref={ref} invalid={!!error} className={className} {...props} />
  )
})

export default Input
