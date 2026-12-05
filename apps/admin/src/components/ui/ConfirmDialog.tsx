import type { ReactNode } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';
import type { IconName } from './Icon';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  confirmIcon?: IconName;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Pede confirmação antes de uma ação (sobretudo exclusões). */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  confirmIcon,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      busy={loading}
      role="alertdialog"
      footer={
        <>
          <Button onClick={onCancel} disabled={loading} autoFocus>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} icon={confirmIcon ?? (danger ? 'trash' : 'check')} loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="confirm__text">{children}</div>
    </Modal>
  );
}
