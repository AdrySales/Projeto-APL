import { useRef, useState, type DragEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Media } from '@apl/shared';
import { errorMessage } from '../../lib/api';
import { acceptAttr, normalizeFile, uploadFiles, validateFile } from '../../lib/upload';
import type { MediaKind } from '@apl/shared';
import { mediaKeys } from '../../hooks/useMedia';
import { Icon } from '../ui/Icon';

interface UploadItem {
  key: number;
  name: string;
  progress: number;
  status: 'waiting' | 'uploading' | 'done' | 'error';
  error?: string;
}

interface UploadDropzoneProps {
  onUploaded?: (media: Media[]) => void;
  compact?: boolean;
  multiple?: boolean;
  /** Restringe o tipo aceito (undefined = imagens, áudios e documentos). */
  kind?: MediaKind;
}

let seq = 1;

const HINTS = {
  image: 'JPG, PNG, WEBP, GIF ou AVIF · até 15 MB por imagem. As imagens são otimizadas automaticamente.',
  audio: 'MP3, M4A, AAC, OGG ou WAV · até 40 MB por áudio.',
  document: 'PDF, Word (DOC, DOCX, ODT), Excel (XLS, XLSX) ou PowerPoint (PPT, PPTX) · até 40 MB por documento.',
  all: 'Imagens (JPG, PNG, WEBP, GIF, AVIF · até 15 MB), áudios (MP3, M4A, OGG, WAV · até 40 MB) ou documentos (PDF, Word, Excel, PowerPoint · até 40 MB). As imagens são otimizadas automaticamente.',
} as const;
const CONCURRENCY = 3;

/** Área para enviar imagens: arrastar e soltar ou escolher no computador. Mostra o progresso de cada arquivo. */
export function UploadDropzone({ onUploaded, compact = false, multiple = true, kind }: UploadDropzoneProps) {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<UploadItem[]>([]);
  const [dragging, setDragging] = useState(false);

  const update = (key: number, patch: Partial<UploadItem>) =>
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).map(normalizeFile);
    if (files.length === 0) return;
    const queue: { key: number; file: File }[] = [];
    const fresh: UploadItem[] = files.map((file) => {
      const key = seq++;
      const error = validateFile(file, kind);
      if (!error) queue.push({ key, file });
      return { key, name: file.name, progress: 0, status: error ? 'error' : 'waiting', error: error ?? undefined };
    });
    setItems((list) => [...list.filter((i) => i.status === 'uploading' || i.status === 'waiting'), ...fresh]);

    const uploaded: Media[] = [];
    const worker = async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const { key, file } = next;
        update(key, { status: 'uploading' });
        try {
          const media = await uploadFiles([file], (p) => update(key, { progress: p }));
          uploaded.push(...media);
          update(key, { status: 'done', progress: 1 });
        } catch (err) {
          update(key, { status: 'error', error: errorMessage(err) });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker));

    if (uploaded.length > 0) {
      void qc.invalidateQueries({ queryKey: mediaKeys.lists });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
      onUploaded?.(uploaded);
      // Limpa as linhas concluídas depois de alguns segundos (mantém os erros visíveis).
      setTimeout(() => setItems((list) => list.filter((i) => i.status !== 'done')), 4000);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) void handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="upload">
      <div
        className={['dropzone', compact && 'dropzone--compact', dragging && 'is-dragging'].filter(Boolean).join(' ')}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <Icon name="upload" size={compact ? 22 : 30} />
        <div className="dropzone__text">
          <strong>
            Arraste{' '}
            {kind === 'audio'
              ? multiple
                ? 'os áudios'
                : 'o áudio'
              : kind === 'image'
              ? multiple
                ? 'as imagens'
                : 'a imagem'
              : kind === 'document'
              ? multiple
                ? 'os documentos'
                : 'o documento'
              : 'os arquivos'}{' '}
            para cá
          </strong>
          <span> ou </span>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => inputRef.current?.click()}>
            Escolher no computador
          </button>
          <p className="dropzone__hint">{HINTS[kind ?? 'all']}</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={acceptAttr(kind)}
          multiple={multiple}
          hidden
          onChange={(e) => {
            if (e.target.files) void handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {items.length > 0 && (
        <ul className="upload__list" aria-live="polite">
          {items.map((i) => (
            <li key={i.key} className={`upload__item upload__item--${i.status}`}>
              <span className="upload__name">{i.name}</span>
              {i.status === 'error' ? (
                <span className="upload__error" role="alert">
                  {i.error}
                </span>
              ) : (
                <>
                  <progress max={1} value={i.progress} aria-label={`Envio de ${i.name}`} />
                  <span className="upload__status">
                    {i.status === 'done' ? 'Enviado' : i.status === 'waiting' ? 'Na fila' : `${Math.round(i.progress * 100)}%`}
                  </span>
                </>
              )}
              {(i.status === 'error' || i.status === 'done') && (
                <button
                  type="button"
                  className="btn btn--ghost btn--icon btn--sm"
                  onClick={() => setItems((l) => l.filter((x) => x.key !== i.key))}
                  aria-label="Remover da lista"
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
