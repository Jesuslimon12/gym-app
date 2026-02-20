import { forwardRef } from 'react'
import { Field, Label, ErrorMessage } from '@/components/catalyst-ui-kit/fieldset'
import { Select as CatalystSelect } from '@/components/catalyst-ui-kit/select'

const Select = forwardRef(function Select({ label, error, id, children, className, ...props }, ref) {
  if (label) {
    return (
      <Field>
        <Label htmlFor={id}>{label}</Label>
        <CatalystSelect id={id} ref={ref} invalid={!!error} className={className} {...props}>
          {children}
        </CatalystSelect>
        {error && <ErrorMessage>{error}</ErrorMessage>}
      </Field>
    )
  }
  return (
    <CatalystSelect id={id} ref={ref} invalid={!!error} className={className} {...props}>
      {children}
    </CatalystSelect>
  )
})

export default Select
