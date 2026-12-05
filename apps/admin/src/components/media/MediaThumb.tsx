import { documentLabel, type Media } from '@apl/shared';
import { useMediaItem } from '../../hooks/useMedia';
import { Icon } from '../ui/Icon';
import { Spinner } from '../ui/Spinner';
import { mediaKind } from '../../lib/upload';

/** Miniatura de uma imagem (usa o cache; busca na API se necessário). */
export function MediaThumb({ id, media, className }: { id?: string | null; media?: Media | null; className?: string }) {
  const query = useMediaItem(media ? null : id);
  const m = media ?? query.data ?? null;
  const cls = ['thumb', className].filter(Boolean).join(' ');

  if (!id && !media) {
    return (
      <span className={`${cls} thumb--empty`}>
        <Icon name="image" size={26} />
      </span>
    );
  }
  if (!m) {
    return (
      <span className={`${cls} thumb--empty`}>
        {query.isError ? <Icon name="alert" size={22} /> : <Spinner size={20} />}
        {query.isError && <span className="sr-only">Imagem não encontrada</span>}
      </span>
    );
  }
  if (mediaKind(m) === 'audio') {
    return (
      <span className={`${cls} thumb--audio`} title={m.originalName}>
        <Icon name="music" size={26} />
      </span>
    );
  }
  if (mediaKind(m) === 'document') {
    return (
      <span className={`${cls} thumb--doc`} title={m.originalName}>
        <Icon name="file" size={26} />
        <span className="sr-only">{documentLabel(m.mimeType)}</span>
      </span>
    );
  }
  return (
    <span className={cls}>
      <img src={m.thumbUrl || m.url} alt={m.alt} loading="lazy" decoding="async" />
    </span>
  );
}
