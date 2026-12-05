import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export function EmptyState({ icon = 'info', title, children, action }: { icon?: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty__icon">
        <Icon name={icon} size={30} />
      </span>
      <h3 className="empty__title">{title}</h3>
      {children && <div className="empty__text">{children}</div>}
      {action && <div className="empty__action">{action}</div>}
    </div>
  );
}

/** Mensagem de erro de carregamento com botão "Tentar novamente". */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="empty empty--error" role="alert">
      <span className="empty__icon">
        <Icon name="alert" size={30} />
      </span>
      <h3 className="empty__title">Não foi possível carregar</h3>
      <div className="empty__text">{message}</div>
      {onRetry && (
        <div className="empty__action">
          <button type="button" className="btn btn--secondary" onClick={onRetry}>
            Tentar novamente
          </button>
        </div>
      )}
    </div>
  );
}
