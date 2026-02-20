'use client'
import {
  Dialog,
  DialogTitle,
  DialogBody,
  DialogActions,
} from '@/components/catalyst-ui-kit/dialog'

export default function Modal({ isOpen, onClose, title, children, actions, size = 'lg' }) {
  return (
    <Dialog open={isOpen} onClose={onClose} size={size}>
      {title && <DialogTitle>{title}</DialogTitle>}
      <DialogBody>{children}</DialogBody>
      {actions && <DialogActions>{actions}</DialogActions>}
    </Dialog>
  )
}
