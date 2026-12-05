import { useParams } from 'react-router';
import type { z } from 'zod';
import { INSIGNIA_ICONS, INSIGNIA_ICON_LABELS, insigniaSchema, type Insignia } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';

type In = z.input<typeof insigniaSchema>;
type Out = z.output<typeof insigniaSchema>;
const F = typedFields<In>();
const ICON_OPTIONS = INSIGNIA_ICONS.map((value) => ({ value, label: INSIGNIA_ICON_LABELS[value] }));

export function InsigniaFormPage() {
  const { id } = useParams();
  const entity = useEntityForm<In, Out, Insignia>({
    collection: 'insignias',
    id,
    schema: insigniaSchema,
    empty: { tag: '', title: '', description: '', imageId: null, icon: 'cert', linkUrl: '', linkLabel: '' },
    fromRecord: (i) => ({
      tag: i.tag,
      title: i.title,
      description: i.description,
      imageId: i.imageId,
      icon: i.icon,
      linkUrl: i.linkUrl,
      linkLabel: i.linkLabel,
    }),
    listPath: '/insignias',
    editPath: (newId) => `/insignias/${newId}`,
    messages: { created: 'Insígnia cadastrada.', saved: 'Insígnia salva.', deleted: 'Insígnia excluída.' },
  });
  const title = entity.item.data?.title;

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Nova insígnia' : 'Editar insígnia'}
      breadcrumbs={[{ label: 'Insígnias', to: '/insignias' }, { label: entity.isNew ? 'Nova' : title ?? '…' }]}
      deleteTitle="Excluir esta insígnia?"
      deleteText={<p>“{title}” será removida do site. Esta ação não pode ser desfeita.</p>}
    >
      <FormSection title="Texto" columns={2}>
        <F.Text name="title" label="Título" required maxLength={160} />
        <F.Text name="tag" label="Etiqueta" maxLength={80} help="Texto pequeno acima do título. Ex.: Comenda · 2016" />
        <F.TextArea name="description" label="Descrição" rows={6} maxLength={3000} fieldClassName="span-2" help="Para um novo parágrafo, deixe uma linha em branco." />
      </FormSection>
      <FormSection title="Imagem" columns={2}>
        <div className="span-2">
          <F.Image name="imageId" label="Foto da insígnia" emptyText="Sem imagem: o site mostra o ícone escolhido abaixo." />
        </div>
        <F.Select name="icon" label="Ícone (quando não há imagem)" options={ICON_OPTIONS} />
      </FormSection>
      <FormSection title="Link (opcional)" description="Botão para saber mais — por exemplo, o diploma em PDF ou uma matéria." columns={2}>
        <F.Text name="linkUrl" label="Endereço do link" placeholder="https://" maxLength={500} help="Comece com https:// (ou / para uma página do site)." />
        <F.Text name="linkLabel" label="Texto do botão" maxLength={80} help="Ex.: Ver diploma" />
      </FormSection>
    </EntityFormPage>
  );
}
