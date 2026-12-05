import { useEffect, useState } from 'react';
import type { Media, MediaKind } from '@apl/shared';
import { mediaKind } from '../../lib/upload';
import { useMediaList } from '../../hooks/useMedia';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { errorMessage } from '../../lib/api';
import { Button } from '../ui/Button';
import { EmptyState, ErrorState } from '../ui/EmptyState';
import { Modal } from '../ui/Modal';
import { Pagination } from '../ui/Pagination';
import { LoadingBlock } from '../ui/Spinner';
import { MediaGrid } from './MediaGrid';
import { UploadDropzone } from './UploadDropzone';

interface MediaPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: Media[]) => void;
  multiple?: boolean;
  title?: string;
  /** Tipo de mídia exibido e aceito no envio (padrão: imagens). */
  kind?: MediaKind;
}

const PAGE_SIZE = 24;

/** Textos da janela para cada tipo de mídia (imagem: singular / plural). */
const TEXTS = {
  image: {
    title: 'Escolher imagem',
    titleMany: 'Escolher imagens',
    desc: 'Clique em uma imagem para escolhê-la ou envie uma nova do seu computador.',
    descMany: 'Clique nas imagens para marcá-las (pode escolher várias) ou envie novas do seu computador.',
    use: 'Usar esta imagem',
    useMany: 'Usar imagens marcadas',
    empty: 'Nenhuma imagem na biblioteca',
    search: 'Buscar imagens',
    label: ['imagem', 'imagens'] as [string, string],
  },
  audio: {
    title: 'Escolher áudio',
    titleMany: 'Escolher áudios',
    desc: 'Clique em um áudio para escolhê-lo ou envie um novo do seu computador.',
    descMany: 'Clique nos áudios para marcá-los ou envie novos do seu computador.',
    use: 'Usar este áudio',
    useMany: 'Usar áudios marcados',
    empty: 'Nenhum áudio na biblioteca',
    search: 'Buscar áudios',
    label: ['áudio', 'áudios'] as [string, string],
  },
  document: {
    title: 'Escolher documento',
    titleMany: 'Escolher documentos',
    desc: 'Clique em um documento (PDF, Word, Excel, PowerPoint) para escolhê-lo ou envie um novo do seu computador.',
    descMany: 'Clique nos documentos para marcá-los ou envie novos do seu computador.',
    use: 'Usar este documento',
    useMany: 'Usar documentos marcados',
    empty: 'Nenhum documento na biblioteca',
    search: 'Buscar documentos',
    label: ['documento', 'documentos'] as [string, string],
  },
} satisfies Record<MediaKind, unknown>;

/** Janela para escolher imagem(ns), áudio ou documento da biblioteca — permite também enviar novos arquivos. */
export function MediaPicker({ open, onClose, onSelect, multiple = false, title, kind = 'image' }: MediaPickerProps) {
  const t = TEXTS[kind];
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Map<string, Media>>(new Map());
  const q = useDebouncedValue(search.trim());

  // Recomeça a seleção sempre que a janela é aberta.
  useEffect(() => {
    if (open) setSelected(new Map());
  }, [open]);
  useEffect(() => setPage(1), [q]);

  const list = useMediaList({ q, page, pageSize: PAGE_SIZE, kind });
  // Garante o filtro mesmo se a API devolver todos os tipos.
  const items = (list.data?.items ?? []).filter((m) => mediaKind(m) === kind);

  const toggle = (m: Media) => {
    setSelected((prev) => {
      const next = new Map(multiple ? prev : []);
      if (prev.has(m.id)) next.delete(m.id);
      else next.set(m.id, m);
      return next;
    });
  };

  const confirm = () => {
    onSelect([...selected.values()]);
    onClose();
  };

  const handleUploaded = (media: Media[]) => {
    setPage(1);
    setSearch('');
    setSelected((prev) => {
      if (!multiple) return new Map(media.slice(0, 1).map((m) => [m.id, m]));
      const next = new Map(prev);
      for (const m of media) next.set(m.id, m);
      return next;
    });
  };

  const count = selected.size;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={title ?? (multiple ? t.titleMany : t.title)}
      description={multiple ? t.descMany : t.desc}
      footer={
        <>
          <span className="modal__foot-info">
            {count === 0 ? 'Nada marcado' : count === 1 ? '1 item marcado' : `${count} itens marcados`}
          </span>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" icon="check" disabled={count === 0} onClick={confirm}>
            {multiple ? t.useMany : t.use}
          </Button>
        </>
      }
    >
      <div className="picker">
        <UploadDropzone compact multiple={multiple} kind={kind} onUploaded={handleUploaded} />
        <div className="picker__toolbar">
          <input
            type="search"
            className="input"
            placeholder="Buscar por nome, descrição ou legenda…"
            aria-label={t.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {list.isPending ? (
          <LoadingBlock label="Carregando…" />
        ) : list.isError ? (
          <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
        ) : items.length === 0 ? (
          <EmptyState icon={kind === 'document' ? 'file' : kind === 'audio' ? 'music' : 'image'} title={q ? 'Nada encontrado' : t.empty}>
            {q ? 'Tente outra palavra.' : 'Envie um arquivo usando a área acima.'}
          </EmptyState>
        ) : (
          <>
            <MediaGrid items={items} mode="pick" selectedIds={new Set(selected.keys())} onSelect={toggle} />
            <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} itemLabel={t.label} />
          </>
        )}
      </div>
    </Modal>
  );
}
