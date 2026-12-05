import { useId, useState, type ReactNode } from 'react';
import { useMediaItem } from '../../hooks/useMedia';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { MediaPicker } from './MediaPicker';
import { MediaThumb } from './MediaThumb';

interface ImageFieldProps {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  value: string | null | undefined;
  onChange: (id: string | null) => void;
  /** Texto exibido quando não há imagem (ex.: "Sem foto: será exibido um retrato com as iniciais"). */
  emptyText?: string;
}

/** Campo de imagem: pré-visualização + escolher / trocar / remover. */
export function ImageField({ label, help, error, value, onChange, emptyText = 'Nenhuma imagem escolhida' }: ImageFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const media = useMediaItem(value);
  const missingAlt = media.data && !media.data.alt.trim();

  return (
    <div className={['field image-field', error && 'field--error'].filter(Boolean).join(' ')} role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="field__label">
        {label}
      </span>
      <div className="image-field__row">
        <MediaThumb id={value} className="image-field__thumb" />
        <div className="image-field__side">
          {value ? (
            <p className="image-field__name">{media.data ? media.data.alt || media.data.originalName : media.isError ? 'Imagem não encontrada na biblioteca' : 'Carregando…'}</p>
          ) : (
            <p className="image-field__name image-field__name--empty">{emptyText}</p>
          )}
          {missingAlt && (
            <p className="image-field__warn">
              <Icon name="alert" size={14} /> Imagem sem descrição. Adicione-a na Biblioteca de imagens.
            </p>
          )}
          <div className="image-field__actions">
            <Button size="sm" icon="image" onClick={() => setOpen(true)}>
              {value ? 'Trocar imagem' : 'Escolher imagem'}
            </Button>
            {value && (
              <Button size="sm" variant="ghost" icon="close" onClick={() => onChange(null)}>
                Remover
              </Button>
            )}
          </div>
        </div>
      </div>
      {help && <p className="field__help">{help}</p>}
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={(list) => list[0] && onChange(list[0].id)} />
    </div>
  );
}
