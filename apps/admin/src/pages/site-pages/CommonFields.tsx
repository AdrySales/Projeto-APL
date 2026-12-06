import { FormText, FormTextArea } from '../../components/form/FormFields';
import { FormSection, MarkupHelp } from '../../components/form/FormSection';

/** Faixa azul-marinho no topo das páginas internas (título + subtítulo). */
export function HeroFields({ prefix = 'hero', title = 'Cabeçalho da página' }: { prefix?: string; title?: string }) {
  return (
    <FormSection title={title} description="Faixa azul-marinho com o título, no topo da página.">
      <FormTextArea name={`${prefix}.title`} label="Título" rows={2} maxLength={120} help={<MarkupHelp />} />
      <FormTextArea name={`${prefix}.subtitle`} label="Subtítulo" rows={2} maxLength={400} help="Frase curta abaixo do título." />
    </FormSection>
  );
}

/** Cabeçalho de uma seção: chamada pequena (eyebrow) + título + subtítulo. */
export function SectionHeadFields({ prefix, title, description }: { prefix: string; title: string; description?: string }) {
  return (
    <FormSection title={title} description={description}>
      <FormText
        name={`${prefix}.eyebrow`}
        label="Chamada (texto pequeno acima do título)"
        maxLength={80}
        help="Aparece em letras maiúsculas douradas. Ex.: NOSSA HISTÓRIA"
      />
      <FormTextArea name={`${prefix}.title`} label="Título da seção" rows={2} maxLength={160} help={<MarkupHelp />} />
      <FormTextArea name={`${prefix}.subtitle`} label="Subtítulo da seção" rows={2} maxLength={400} />
    </FormSection>
  );
}
