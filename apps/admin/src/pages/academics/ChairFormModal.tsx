import { useEffect, useState } from 'react';
import { FormProvider, useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { z } from 'zod';
import { API, chairSchema, type Chair, type WithMedia } from '@apl/shared';
import { api, errorMessage } from '../../lib/api';
import { typedFields } from '../../components/form/FormFields';
import { FormAlert } from '../../components/form/FormAlert';
import { FormSection } from '../../components/form/FormSection';
import { applyServerErrors } from '../../components/form/serverErrors';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';

type ChairIn = z.input<typeof chairSchema>;
type ChairOut = z.output<typeof chairSchema>;
const F = typedFields<ChairIn>();

const toValues = (c: Chair): ChairIn => ({
  occupantName: c.occupantName,
  occupantPhotoId: c.occupantPhotoId,
  occupantBio: c.occupantBio ?? '',
  patronName: c.patronName,
  patronLife: c.patronLife,
  patronBio: c.patronBio,
  patronFullBio: c.patronFullBio ?? '',
  patronPhotoId: c.patronPhotoId,
});

export function ChairFormModal({ chair, onClose }: { chair: WithMedia<Chair> | null; onClose: () => void }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [confirmClose, setConfirmClose] = useState(false);
  const form = useForm<ChairIn, unknown, ChairOut>({
    resolver: zodResolver(chairSchema) as Resolver<ChairIn, unknown, ChairOut>,
    mode: 'onTouched',
  });
  const save = useMutation({
    mutationFn: ({ number, body }: { number: number; body: ChairOut }) => api.put<WithMedia<Chair>>(API.admin.chair(number), body),
    onSuccess: (saved) => {
      qc.setQueryData<WithMedia<Chair>[]>(['chairs'], (list) => list?.map((c) => (c.number === saved.number ? saved : c)));
      void qc.invalidateQueries({ queryKey: ['chairs'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  useEffect(() => {
    if (chair) form.reset(toValues(chair));
  }, [chair, form]);

  if (!chair) return null;

  const close = () => (form.formState.isDirty ? setConfirmClose(true) : onClose());

  const onSubmit = form.handleSubmit(
    async (values) => {
      try {
        await save.mutateAsync({ number: chair.number, body: values });
        form.reset(values);
        toast.success(`Cadeira ${chair.number} salva.`);
        onClose();
      } catch (err) {
        applyServerErrors(err, form.setError);
        toast.error(errorMessage(err));
      }
    },
    () => toast.error('Há campos com problemas. Verifique as mensagens em vermelho.'),
  );

  return (
    <>
      <Modal
        open
        onClose={close}
        size="lg"
        title={`Cadeira nº ${chair.number}`}
        description="Deixe patrono e ocupante em branco para mostrar a cadeira como vaga."
        busy={save.isPending}
        footer={
          <>
            <Button onClick={close}>Cancelar</Button>
            <Button type="submit" form="chair-form" variant="primary" icon="check" loading={save.isPending}>
              Salvar cadeira
            </Button>
          </>
        }
      >
        <FormProvider {...form}>
          <form id="chair-form" onSubmit={onSubmit} noValidate>
            <FormAlert />
            <FormSection title="Patrono" description="Personalidade homenageada pela cadeira." columns={2}>
              <F.Text name="patronName" label="Nome do patrono" maxLength={160} />
              <F.Text name="patronLife" label="Datas de vida" maxLength={60} help="Ex.: 1876 – 1908" />
              <F.TextArea
                name="patronBio"
                label="Biografia (resumo)"
                rows={5}
                maxLength={3000}
                fieldClassName="span-2"
                help="Texto curto, usado na página do patrono quando não há biografia completa. Para um novo parágrafo, deixe uma linha em branco."
              />
              <F.TextArea
                name="patronFullBio"
                label="Biografia completa do patrono"
                rows={14}
                maxLength={60000}
                fieldClassName="span-2"
                help="Opcional. Aparece na página própria do patrono no site, com a vida e a obra em detalhes. Para um novo parágrafo, deixe uma linha em branco."
              />
              <div className="span-2">
                <F.Image name="patronPhotoId" label="Retrato do patrono" emptyText="Sem foto: o site mostra as iniciais." />
              </div>
            </FormSection>
            <FormSection title="Ocupante" description="Acadêmico(a) que ocupa a cadeira atualmente.">
              <F.Text name="occupantName" label="Nome do ocupante" maxLength={160} />
              <F.TextArea
                name="occupantBio"
                label="Biografia do acadêmico"
                rows={12}
                maxLength={60000}
                help="Opcional. Com biografia, o nome do acadêmico vira um link para a página dele no site. Para um novo parágrafo, deixe uma linha em branco; *texto* fica em itálico."
              />
              <F.Image name="occupantPhotoId" label="Foto do ocupante" emptyText="Sem foto: o site mostra as iniciais." />
            </FormSection>
          </form>
        </FormProvider>
      </Modal>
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
        As alterações nesta cadeira ainda não foram salvas.
      </ConfirmDialog>
    </>
  );
}
