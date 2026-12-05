import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { CollectionName } from '@apl/shared';
import { useCollectionList, useDeleteItem, useReorder, type WithId } from '../hooks/useCollection';
import { errorMessage } from '../lib/api';
import { Button, ButtonLink } from './ui/Button';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { EmptyState, ErrorState } from './ui/EmptyState';
import type { IconName } from './ui/Icon';
import { MediaThumb } from './media/MediaThumb';
import { PageHeader, type Crumb } from './ui/PageHeader';
import { SortableList } from './ui/SortableList';
import { LoadingBlock } from './ui/Spinner';
import { useToast } from './ui/Toast';

export interface RowView {
  title: string;
  subtitle?: ReactNode;
  imageId?: string | null;
  badges?: ReactNode;
}

interface CollectionListPageProps<T extends WithId> {
  collection: CollectionName;
  title: string;
  description?: ReactNode;
  breadcrumbs?: Crumb[];
  icon: IconName;
  newPath: string;
  newLabel: string;
  editPath: (item: T) => string;
  row: (item: T) => RowView;
  /** Ações extras por linha (ex.: mostrar/ocultar). */
  rowActions?: (item: T) => ReactNode;
  headerActions?: ReactNode;
  emptyTitle: string;
  emptyText: ReactNode;
  /** Nome no singular, com artigo, para mensagens (ex.: "o presidente"). */
  itemNoun: string;
  /** Mensagem extra no diálogo de exclusão. */
  deleteHint?: ReactNode;
}

/** Lista ordenável de uma coleção, com criar / editar / excluir. */
export function CollectionListPage<T extends WithId>(props: CollectionListPageProps<T>) {
  const { collection, title, description, breadcrumbs, icon, newPath, newLabel, editPath, row, rowActions, headerActions, emptyTitle, emptyText, itemNoun, deleteHint } = props;
  const toast = useToast();
  const list = useCollectionList<T>(collection);
  const reorder = useReorder<T>(collection);
  const del = useDeleteItem(collection);
  const [toDelete, setToDelete] = useState<T | null>(null);

  const handleReorder = (ids: string[]) =>
    reorder.mutate(ids, {
      onSuccess: () => toast.success('Nova ordem salva.'),
      onError: (err) => toast.error(`A ordem não foi salva: ${errorMessage(err)}`),
    });

  const confirmDelete = () => {
    if (!toDelete) return;
    del.mutate(toDelete.id, {
      onSuccess: () => {
        toast.success(`Excluído: ${row(toDelete).title}`);
        setToDelete(null);
      },
      onError: (err) => {
        toast.error(errorMessage(err));
        setToDelete(null);
      },
    });
  };

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        actions={
          <>
            {headerActions}
            <ButtonLink to={newPath} variant="primary" icon="plus">
              {newLabel}
            </ButtonLink>
          </>
        }
      />

      {list.isPending ? (
        <LoadingBlock />
      ) : list.isError ? (
        <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
      ) : list.data.length === 0 ? (
        <EmptyState
          icon={icon}
          title={emptyTitle}
          action={
            <ButtonLink to={newPath} variant="primary" icon="plus">
              {newLabel}
            </ButtonLink>
          }
        >
          {emptyText}
        </EmptyState>
      ) : (
        <>
          <p className="hint">
            A ordem abaixo é a mesma exibida no site. Arraste pela alça <span aria-hidden="true">⠿</span> ou use as setas para reordenar — a nova ordem é salva
            automaticamente.
          </p>
          <SortableList
            items={list.data}
            onReorder={handleReorder}
            disabled={reorder.isPending}
            itemName={(i) => row(i).title}
            renderItem={(item) => {
              const v = row(item);
              return (
                <div className="list-row">
                  {v.imageId !== undefined && <MediaThumb id={v.imageId} className="list-row__thumb" />}
                  <div className="list-row__text">
                    <Link to={editPath(item)} className="list-row__title">
                      {v.title}
                    </Link>
                    {v.subtitle && <div className="list-row__sub">{v.subtitle}</div>}
                  </div>
                  {v.badges && <div className="list-row__badges">{v.badges}</div>}
                  <div className="list-row__actions">
                    {rowActions?.(item)}
                    <ButtonLink to={editPath(item)} size="sm" icon="edit">
                      Editar
                    </ButtonLink>
                    <Button size="sm" variant="ghost" icon="trash" iconOnly onClick={() => setToDelete(item)}>
                      {`Excluir ${v.title}`}
                    </Button>
                  </div>
                </div>
              );
            }}
          />
        </>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title={`Excluir ${itemNoun}?`}
        danger
        confirmLabel="Excluir definitivamente"
        loading={del.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        <p>
          <strong>{toDelete ? row(toDelete).title : ''}</strong> será removido do site. Esta ação não pode ser desfeita.
        </p>
        {deleteHint}
      </ConfirmDialog>
    </>
  );
}
