import type { z } from 'zod';
import type { academicosPageSchema, acervoPageContentSchema, historicoPageSchema, insigniasPageSchema, presidentesPageSchema } from '@apl/shared';
import { typedFields } from '../../components/form/FormFields';
import { FormSection, MarkupHelp } from '../../components/form/FormSection';
import { HeroFields, SectionHeadFields } from './CommonFields';

const A = typedFields<z.input<typeof academicosPageSchema>>();
const P = typedFields<z.input<typeof presidentesPageSchema>>();
const I = typedFields<z.input<typeof insigniasPageSchema>>();
const H = typedFields<z.input<typeof historicoPageSchema>>();

export function AcademicosFields() {
  return (
    <>
      <HeroFields />
      <FormSection title="Quadro das 40 cadeiras (tabela)" description="Textos em volta da tabela de cadeiras.">
        <A.TextArea name="plenary.title" label="Título da tabela" rows={2} maxLength={120} help={<MarkupHelp />} />
        <A.TextArea name="plenary.hint" label="Instrução ao visitante" rows={2} maxLength={400} help="Aparece ao lado da busca. Ex.: Clique no nome de um patrono para ler a biografia." />
        <A.TextArea name="plenary.text" label="Texto de apoio" rows={2} maxLength={400} help="Aparece abaixo do título da tabela." />
        <A.TextArea name="plenary.emptyText" label="Nota sobre “A definir”" rows={2} maxLength={400} help="Aparece abaixo da tabela, depois de “A definir”:. Comece com letra minúscula." />
      </FormSection>
            <SectionHeadFields prefix="members" title="Seção Membros" />
      <FormSection title="Observação final">
        <A.TextArea name="note" label="Nota no fim da página" rows={3} maxLength={600} help="Opcional. Ex.: aviso sobre atualização da lista." />
      </FormSection>
    </>
  );
}

export function PresidentesFields() {
  return (
    <>
      <HeroFields />
      <FormSection title="Observação final">
        <P.TextArea name="note" label="Nota no fim da página" rows={3} maxLength={600} help="Opcional." />
      </FormSection>
    </>
  );
}

export function DiretoriaFields() {
  return (
    <>
      <HeroFields />
      <SectionHeadFields prefix="past" title="Seção Diretorias anteriores" description="Títulos acima da lista das gestões anteriores." />
    </>
  );
}

export function InsigniasFields() {
  return (
    <>
      <HeroFields />
      <FormSection title="Lema">
        <I.Text
          name="mottoEyebrow"
          label="Chamada acima do lema"
          maxLength={80}
          help="As palavras do lema são editadas em Configurações gerais."
        />
      </FormSection>
    </>
  );
}

export function HistoricoFields() {
  return (
    <>
      <HeroFields />
      <FormSection title="Seção A cidade" description="Apresentação de Palmares, com texto e imagem." columns={2}>
        <H.Text name="city.eyebrow" label="Chamada (texto pequeno acima do título)" maxLength={80} />
        <H.TextArea name="city.title" label="Título" rows={2} maxLength={160} help={<MarkupHelp />} />
        <H.TextArea
          name="city.paragraphs"
          label="Texto"
          rows={8}
          maxLength={4000}
          help="Para começar um novo parágrafo, deixe uma linha em branco entre eles."
          fieldClassName="span-2"
        />
        <div className="span-2">
          <H.Image name="city.imageId" label="Imagem da seção" />
        </div>
      </FormSection>
      <SectionHeadFields prefix="timeline" title="Seção Linha do tempo" description="Títulos acima da linha do tempo. Os marcos são cadastrados em “Linha do tempo”." />
    </>
  );
}

export function NoticiasFields() {
  return <HeroFields />;
}

const AC = typedFields<z.input<typeof acervoPageContentSchema>>();

export function GaleriaFields() {
  return <HeroFields />;
}

export function LivrosFields() {
  return <HeroFields />;
}

export function AcervoFields() {
  return (
    <>
      <HeroFields />
      <FormSection title="Cartão da Galeria de Fotos" description="Cartão em destaque, na aba Acervo, que leva à Galeria de Fotos.">
        <AC.Text name="galleryCard.title" label="Título do cartão" maxLength={120} />
        <AC.TextArea name="galleryCard.text" label="Texto do cartão" rows={2} maxLength={300} />
      </FormSection>
    </>
  );
}
