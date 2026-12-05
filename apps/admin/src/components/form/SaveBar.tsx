import type { ReactNode } from 'react';
import { Icon } from '../ui/Icon';

interface SaveBarProps {
  dirty: boolean;
  children: ReactNode;
  /** Texto à esquerda quando não há alterações. */
  idleText?: string;
}

/** Barra fixa no rodapé do formulário com o estado e os botões de salvar. */
export function SaveBar({ dirty, children, idleText = 'Nenhuma alteração pendente' }: SaveBarProps) {
  return (
    <div className={['save-bar', dirty && 'is-dirty'].filter(Boolean).join(' ')}>
      <span className="save-bar__status" aria-live="polite">
        {dirty ? (
          <>
            <Icon name="alert" size={16} /> Há alterações não salvas
          </>
        ) : (
          <>
            <Icon name="check" size={16} /> {idleText}
          </>
        )}
      </span>
      <div className="save-bar__actions">{children}</div>
    </div>
  );
}
