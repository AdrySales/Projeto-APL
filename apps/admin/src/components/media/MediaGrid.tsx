import { documentLabel, type Media } from '@apl/shared';
import { formatBytes, mediaKind } from '../../lib/upload';
import { Icon } from '../ui/Icon';

interface MediaGridProps {
  items: Media[];
  selectedIds?: Set<string>;
  onSelect: (media: Media) => void;
  /** "pick" = seleção (marcador); "manage" = abrir detalhes. */
  mode?: 'pick' | 'manage';
}

export function MediaGrid({ items, selectedIds, onSelect, mode = 'manage' }: MediaGridProps) {
  return (
    <ul className="media-grid">
      {items.map((m) => {
        const selected = selectedIds?.has(m.id) ?? false;
        const kind = mediaKind(m);
        const audio = kind === 'audio';
        const doc = kind === 'document';
        const missingAlt = kind === 'image' && !m.alt.trim();
        return (
          <li key={m.id}>
            <button
              type="button"
              className={['media-card', selected && 'is-selected', missingAlt && 'is-missing-alt'].filter(Boolean).join(' ')}
              onClick={() => onSelect(m)}
              aria-pressed={mode === 'pick' ? selected : undefined}
              title={m.alt || m.originalName}
            >
              <span className={['media-card__img', audio && 'media-card__img--audio', doc && 'media-card__img--doc'].filter(Boolean).join(' ')}>
                {audio ? (
                  <Icon name="music" size={40} />
                ) : doc ? (
                  <>
                    <Icon name="file" size={40} />
                    <span className="media-card__format">{documentLabel(m.mimeType)}</span>
                  </>
                ) : (
                  <img src={m.thumbUrl || m.url} alt="" loading="lazy" decoding="async" />
                )}
                {mode === 'pick' && (
                  <span className="media-card__check" aria-hidden="true">
                    {selected && <Icon name="check" size={16} />}
                  </span>
                )}
              </span>
              <span className="media-card__meta">
                <span className="media-card__name">
                  {audio && <span className="sr-only">Áudio: </span>}
                  {doc && <span className="sr-only">Documento {documentLabel(m.mimeType)}: </span>}
                  {doc ? m.originalName : m.alt || m.originalName}
                </span>
                {missingAlt && (
                  <span className="media-card__warn">
                    <Icon name="alert" size={13} /> Sem descrição
                  </span>
                )}
                {audio && <span className="media-card__kind">Áudio</span>}
                {doc && <span className="media-card__kind">{`${documentLabel(m.mimeType)} · ${formatBytes(m.size)}`}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
