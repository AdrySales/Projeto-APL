import { useParams } from 'react-router';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { z } from 'zod';
import { boardSchema, councilSchema, type Board } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';

/** Linhas de texto → lista (ignora linhas vazias). */
const toLines = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/**
 * No formulário, os nomes de cada conselho são editados como texto (um por linha);
 * ao enviar, viram a lista `items` validada pelo schema compartilhado.
 */
const boardFormSchema = boardSchema.omit({ councils: true }).extend({
  councils: z
    .array(
      z
        .object({
          title: councilSchema.shape.title,
          itemsText: z.string().refine((t) => toLines(t).every((l) => l.length <= 200), 'Cada nome pode ter no máximo 200 caracteres'),
        })
        .transform((c) => ({ title: c.title, items: toLines(c.itemsText) })),
    )
    .default([]),
});

type In = z.input<typeof boardFormSchema>;
type Out = z.output<typeof boardFormSchema>;
const F = typedFields<In>();

const EMPTY: In = { title: '', description: '', isCurrent: false, members: [], councils: [], imageId: null };

export function BoardFormPage() {
  const { id } = useParams();
  const entity = useEntityForm<In, Out, Board>({
    collection: 'boards',
    id,
    schema: boardFormSchema,
    empty: EMPTY,
    fromRecord: (b) => ({
      title: b.title,
      description: b.description,
      isCurrent: b.isCurrent,
      imageId: b.imageId,
      members: (b.members ?? []).map((m) => ({ role: m.role, name: m.name, subtitle: m.subtitle, photoId: m.photoId ?? null, highlight: m.highlight })),
      councils: (b.councils ?? []).map((c) => ({ title: c.title, itemsText: c.items.join('\n') })),
    }),
    listPath: '/diretorias',
    editPath: (newId) => `/diretorias/${newId}`,
    messages: { created: 'Diretoria cadastrada.', saved: 'Diretoria salva.', deleted: 'Diretoria excluída.' },
  });
  const title = entity.item.data?.title;

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Nova diretoria' : 'Editar diretoria'}
      breadcrumbs={[{ label: 'Diretorias', to: '/diretorias' }, { label: entity.isNew ? 'Nova' : title ?? '…' }]}
      deleteTitle="Excluir esta diretoria?"
      deleteText={<p>“{title}” e todos os seus integrantes serão removidos do site. Esta ação não pode ser desfeita.</p>}
    >
      <FormSection title="Gestão" columns={2}>
        <F.Text name="title" label="Título" required maxLength={120} help="Ex.: Biênio 2026–2028" />
        <F.Checkbox name="isCurrent" label="É a diretoria atual" help="Ao marcar, as outras deixam de ser “atual” automaticamente." />
        <F.TextArea name="description" label="Descrição" rows={2} maxLength={400} fieldClassName="span-2" help="Ex.: eleita em Assembleia Geral em 15 de março de 2026." />
        <div className="span-2">
          <F.Image name="imageId" label="Foto da diretoria ou da assembleia" />
        </div>
      </FormSection>
      <MembersFields />
      <CouncilsFields />
    </EntityFormPage>
  );
}

function MembersFields() {
  const { control } = useFormContext<In>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'members' });
  return (
    <FormSection title="Integrantes" description="Cargos e nomes, na ordem em que aparecem no site. Marque “destaque” para os cargos principais (cartões maiores no topo).">
      {fields.length === 0 ? (
        <EmptyState icon="users" title="Nenhum integrante">
          Adicione o(a) presidente, vice, secretários etc.
        </EmptyState>
      ) : (
        <ol className="repeat">
          {fields.map((f, i) => (
            <li key={f.id} className="repeat__item">
              <div className="repeat__head">
                <span className="repeat__title">Integrante {i + 1}</span>
                <div className="repeat__tools">
                  <Button size="sm" variant="ghost" icon="up" iconOnly disabled={i === 0} onClick={() => move(i, i - 1)}>
                    {`Subir integrante ${i + 1}`}
                  </Button>
                  <Button size="sm" variant="ghost" icon="down" iconOnly disabled={i === fields.length - 1} onClick={() => move(i, i + 1)}>
                    {`Descer integrante ${i + 1}`}
                  </Button>
                  <Button size="sm" variant="ghost" icon="trash" className="btn--danger-text" onClick={() => remove(i)}>
                    Remover
                  </Button>
                </div>
              </div>
              <div className="form-grid form-grid--2">
                <F.Text name={`members.${i}.role`} label="Cargo" required maxLength={80} help="Ex.: Presidente" />
                <F.Text name={`members.${i}.name`} label="Nome" required maxLength={160} />
                <F.Text name={`members.${i}.subtitle`} label="Informação complementar" maxLength={200} help="Ex.: Cadeira 35 · Patrono José Lagreca" fieldClassName="span-2" />
                <div className="span-2">
                  <F.Image name={`members.${i}.photoId`} label="Foto" emptyText="Sem foto: o site mostra as iniciais." />
                </div>
                <F.Checkbox name={`members.${i}.highlight`} label="Destaque (cartão grande no topo)" fieldClassName="span-2" />
              </div>
            </li>
          ))}
        </ol>
      )}
      <div>
        <Button size="sm" icon="plus" onClick={() => append({ role: '', name: '', subtitle: '', photoId: null, highlight: false })}>
          Adicionar integrante
        </Button>
      </div>
    </FormSection>
  );
}

function CouncilsFields() {
  const { control } = useFormContext<In>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'councils' });
  return (
    <FormSection title="Conselhos e comissões" description="Ex.: Conselho Fiscal, Conselho Consultivo. Opcional.">
      {fields.length === 0 && <p className="hint">Nenhum conselho cadastrado.</p>}
      <ol className="repeat">
        {fields.map((f, i) => (
          <li key={f.id} className="repeat__item">
            <div className="repeat__head">
              <span className="repeat__title">Conselho {i + 1}</span>
              <div className="repeat__tools">
                <Button size="sm" variant="ghost" icon="up" iconOnly disabled={i === 0} onClick={() => move(i, i - 1)}>
                  {`Subir conselho ${i + 1}`}
                </Button>
                <Button size="sm" variant="ghost" icon="down" iconOnly disabled={i === fields.length - 1} onClick={() => move(i, i + 1)}>
                  {`Descer conselho ${i + 1}`}
                </Button>
                <Button size="sm" variant="ghost" icon="trash" className="btn--danger-text" onClick={() => remove(i)}>
                  Remover
                </Button>
              </div>
            </div>
            <F.Text name={`councils.${i}.title`} label="Nome do conselho" required maxLength={120} />
            <F.TextArea
              name={`councils.${i}.itemsText`}
              label="Integrantes"
              rows={4}
              help="Um nome por linha (até 200 caracteres cada). Ex.: Maria da Silva (Presidente)"
            />
          </li>
        ))}
      </ol>
      <div>
        <Button size="sm" icon="plus" onClick={() => append({ title: '', itemsText: '' })}>
          Adicionar conselho
        </Button>
      </div>
    </FormSection>
  );
}
