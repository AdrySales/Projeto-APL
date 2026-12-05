import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { documentLabel, mediaUpdateSchema, type Media, type MediaKind, type MediaUsage } from '@apl/shared';
import { fetchMediaUsage, useDeleteMedia, useMediaItem, useUpdateMedia } from '../../hooks/useMedia';
import { ApiError, errorMessage } from '../../lib/api';
import { formatDateTime } from '../../lib/dates';
import { formatBytes, mediaKind } from '../../lib/upload';
import { applyServerErrors } from '../../components/form/serverErrors';
import { Button, ExternalButtonLink } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { TextArea, TextInput } from '../../components/ui/Field';
import { Icon } from '../../components/ui/Icon';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

interface Props {
  media: Media | null;
  onClose: () => void;
}

/** Nome do arquivo em cada mensagem: "a imagem", "o áudio", "o documento". */
const NOUN: Record<MediaKind, { noun: string; the: string; The: string; this: string; saved: string; deleted: string; unused: string; sent: string }> = {
  image: { noun: 'imagem', the: 'a imagem', The: 'A imagem', this: 'esta imagem', saved: 'Informações da imagem salvas.', deleted: 'Imagem excluída.', unused: 'usada', sent: 'Enviada' },
  audio: { noun: 'áudio', the: 'o áudio', The: 'O áudio', this: 'este áudio', saved: 'Informações do áudio salvas.', deleted: 'Áudio excluído.', unused: 'usado', sent: 'Enviado' },
  document: { noun: 'documento', the: 'o documento', The: 'O documento', this: 'este documento', saved: 'Informações do documento salvas.', deleted: 'Documento excluído.', unused: 'usado', sent: 'Enviado' },
};

type DeleteState = { step: 'idle' } | { step: 'checking' } | { step: 'confirm'; usage: MediaUsage[] };

/** Detalhes de um arquivo (imagem, áudio ou documento): descrição, legenda, copiar endereço, excluir. */
export function MediaDetailsModal({ media, onClose }: Props) {
  const toast = useToast();
  // Usa a versão mais recente do cache (ex.: depois de salvar).
  const live = useMediaItem(media?.id).data ?? media;
  const update = useUpdateMedia();
  const del = useDeleteMedia();
  const [deleteState, setDeleteState] = useState<DeleteState>({ step: 'idle' });
  const [confirmClose, setConfirmClose] = useState(false);

  const form = useForm({ resolver: zodResolver(mediaUpdateSchema), defaultValues: { alt: '', caption: '' } });
  const { register, handleSubmit, reset, setError, formState } = form;

  useEffect(() => {
    if (media) {
      reset({ alt: media.alt, caption: media.caption });
      setDeleteState({ step: 'idle' });
    }
  }, [media, reset]);

  if (!media || !live) return null;

  const close = () => {
    if (formState.isDirty) setConfirmClose(true);
    else onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      const saved = await update.mutateAsync({ id: media.id, body: values });
      reset({ alt: saved.alt, caption: saved.caption });
      toast.success(N.saved);
    } catch (err) {
      applyServerErrors(err, setError);
      toast.error(errorMessage(err));
    }
  });

  const kind = mediaKind(live);
  const isAudio = kind === 'audio';
  const isDoc = kind === 'document';
  const N = NOUN[kind];
  const absoluteUrl = new URL(live.url, window.location.origin).href;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      toast.success(`Endereço d${N.the} copiado.`);
    } catch {
      toast.error('Não foi possível copiar. Selecione o endereço e copie manualmente.');
    }
  };

  const startDelete = async () => {
    setDeleteState({ step: 'checking' });
    try {
      const usage = await fetchMediaUsage(media.id);
      setDeleteState({ step: 'confirm', usage });
    } catch (err) {
      setDeleteState({ step: 'idle' });
      toast.error(errorMessage(err));
    }
  };

  const doDelete = (force: boolean) =>
    del.mutate(
      { id: media.id, force },
      {
        onSuccess: () => {
          toast.success(N.deleted);
          setDeleteState({ step: 'idle' });
          onClose();
        },
        onError: (err) => {
          // Passou a ser usada entre a verificação e a exclusão.
          if (err instanceof ApiError && err.status === 409 && Array.isArray(err.details)) {
            setDeleteState({ step: 'confirm', usage: err.details as MediaUsage[] });
          } else {
            setDeleteState({ step: 'idle' });
            toast.error(errorMessage(err));
          }
        },
      },
    );

  const usage = deleteState.step === 'confirm' ? deleteState.usage : [];
  const inUse = usage.length > 0;

  return (
    <>
      <Modal
        open
        onClose={close}
        size="lg"
        title={`Detalhes d${N.the}`}
        busy={update.isPending}
        footer={
          <>
            <Button variant="ghost" icon="trash" className="btn--danger-text" loading={deleteState.step === 'checking'} onClick={() => void startDelete()}>
              {`Excluir ${N.noun}`}
            </Button>
            <span className="spacer" />
            <Button onClick={close}>Fechar</Button>
            <Button variant="primary" icon="check" loading={update.isPending} disabled={!formState.isDirty} onClick={() => void onSubmit()}>
              Salvar
            </Button>
          </>
        }
      >
        <div className="media-details">
          <div className="media-details__preview">
            {isDoc ? (
              <div className="media-details__doc">
                <Icon name="file" size={48} />
                <span className="media-card__format">{documentLabel(live.mimeType)}</span>
                <p className="media-details__doc-name">{live.originalName}</p>
                <ExternalButtonLink href={live.url} variant="secondary" size="sm" icon="download">
                  Abrir / baixar
                </ExternalButtonLink>
              </div>
            ) : isAudio ? (
              <audio controls preload="metadata" src={live.url} className="media-details__audio">
                Seu navegador não reproduz áudio.
              </audio>
            ) : (
              <img src={live.url} alt={live.alt} />
            )}
            <dl className="media-details__info">
              <dt>Arquivo original</dt>
              <dd>{live.originalName}</dd>
              {isDoc && (
                <>
                  <dt>Formato</dt>
                  <dd>{documentLabel(live.mimeType)}</dd>
                </>
              )}
              <dt>{kind === 'image' ? 'Dimensões' : 'Tamanho'}</dt>
              <dd>{kind === 'image' ? `${live.width} × ${live.height} px · ${formatBytes(live.size)}` : formatBytes(live.size)}</dd>
              <dt>{N.sent} em</dt>
              <dd>{formatDateTime(live.createdAt)}</dd>
            </dl>
          </div>
          <form className="stack" onSubmit={onSubmit} noValidate>
            {kind === 'image' && !live.alt.trim() && (
              <p className="alert alert--warning">
                <Icon name="alert" size={18} /> Esta imagem ainda não tem descrição.
              </p>
            )}
            <TextArea
              label={kind === 'image' ? 'Descrição (texto alternativo)' : 'Descrição'}
              rows={3}
              maxLength={300}
              help={
                isDoc
                  ? 'Ex.: Estatuto da Academia (versão de 2024). Usada como texto do link quando o documento é inserido em uma notícia ou no acervo.'
                  : isAudio
                  ? 'Ex.: Hino da Academia Palmarense de Letras, interpretado pelo coral municipal.'
                  : 'Descreva o que aparece na imagem, como se contasse a alguém que não pode vê-la. Ex.: “Acadêmicos reunidos no auditório durante a posse de 2024”. É lida por leitores de tela e ajuda o Google.'
              }
              error={formState.errors.alt?.message}
              {...register('alt')}
            />
            <TextArea
              label="Legenda"
              rows={2}
              maxLength={500}
              help={kind === 'image' ? 'Opcional. Texto exibido abaixo da imagem no site (ex.: créditos da foto).' : 'Opcional. Anotação interna sobre o arquivo.'}
              error={formState.errors.caption?.message}
              {...register('caption')}
            />
            <div className="copy-url">
              <TextInput label={`Endereço d${N.the}`} value={absoluteUrl} readOnly onFocus={(e) => e.currentTarget.select()} />
              <Button icon="copy" onClick={() => void copy()}>
                Copiar endereço
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteState.step === 'confirm'}
        title={inUse ? `${N.this.charAt(0).toUpperCase()}${N.this.slice(1)} está em uso` : `Excluir ${N.this}?`}
        danger
        confirmLabel={inUse ? 'Excluir mesmo assim' : 'Excluir definitivamente'}
        loading={del.isPending}
        onConfirm={() => doDelete(inUse)}
        onCancel={() => setDeleteState({ step: 'idle' })}
      >
        {inUse ? (
          <>
            <p>{N.The} aparece nos seguintes lugares do site:</p>
            <ul className="usage-list">
              {usage.map((u, i) => (
                <li key={i}>
                  <strong>{u.entity}</strong>
                  {u.label ? ` — ${u.label}` : ''}
                </li>
              ))}
            </ul>
            <p>Se excluir, esses lugares ficarão sem {N.the}. Esta ação não pode ser desfeita.</p>
          </>
        ) : (
          <p>
            {N.The} não está sendo {N.unused} no site e será apagad{kind === 'image' ? 'a' : 'o'} definitivamente.
          </p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={confirmClose}
        title="Descartar alterações?"
        danger
        confirmIcon="close"
        confirmLabel="Descartar"
        cancelLabel="Continuar editando"
        onConfirm={() => {
          setConfirmClose(false);
          onClose();
        }}
        onCancel={() => setConfirmClose(false)}
      >
        A descrição ou a legenda foram alteradas e não foram salvas.
      </ConfirmDialog>
    </>
  );
}
