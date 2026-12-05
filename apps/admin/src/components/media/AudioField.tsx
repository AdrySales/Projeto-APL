import { useId, useState, type ReactNode } from 'react';
import { useMediaItem } from '../../hooks/useMedia';
import { formatBytes } from '../../lib/upload';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { MediaPicker } from './MediaPicker';

interface AudioFieldProps {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  value: string | null | undefined;
  onChange: (id: string | null) => void;
}

/** Campo de áudio (ex.: Hino da APLE): ouvir + escolher / trocar / remover. */
export function AudioField({ label, help, error, value, onChange }: AudioFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const media = useMediaItem(value);
  const m = media.data;

  return (
    <div className={['field audio-field', error && 'field--error'].filter(Boolean).join(' ')} role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="field__label">
        {label}
      </span>
      <div className="audio-field__box">
        {value ? (
          m ? (
            <>
              <p className="audio-field__name">
                <Icon name="music" size={16} /> {m.alt || m.originalName} <span className="muted">· {formatBytes(m.size)}</span>
              </p>
              <audio controls preload="none" src={m.url} className="audio-field__player">
                Seu navegador não reproduz áudio.
              </audio>
            </>
          ) : (
            <p className="audio-field__name muted">{media.isError ? 'Áudio não encontrado na biblioteca' : 'Carregando…'}</p>
          )
        ) : (
          <p className="audio-field__name muted">Nenhum áudio escolhido.</p>
        )}
        <div className="image-field__actions">
          <Button size="sm" icon="music" onClick={() => setOpen(true)}>
            {value ? 'Trocar áudio' : 'Escolher áudio'}
          </Button>
          {value && (
            <Button size="sm" variant="ghost" icon="close" onClick={() => onChange(null)}>
              Remover
            </Button>
          )}
        </div>
      </div>
      {help && <p className="field__help">{help}</p>}
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
      <MediaPicker open={open} kind="audio" onClose={() => setOpen(false)} onSelect={(list) => list[0] && onChange(list[0].id)} />
    </div>
  );
}
