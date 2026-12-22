import { useFieldArray, useFormContext } from 'react-hook-form';
import type { z } from 'zod';
import type { homePageSchema } from '@apl/shared';
import { typedFields } from '../../components/form/FormFields';
import { FormSection, MarkupHelp } from '../../components/form/FormSection';
import { Button } from '../../components/ui/Button';
import { SectionHeadFields } from './CommonFields';

type HomeIn = z.input<typeof homePageSchema>;
const F = typedFields<HomeIn>();
const MAX_STATS = 4;

const LINK_HELP = 'Página do site (ex.: /academicos) ou endereço completo (https://…).';

export function HomeFields() {
  return (
    <>
      <FormSection title="Abertura (topo da página inicial)" description="Primeira coisa que o visitante vê ao entrar no site." columns={2}>
        <F.Text name="hero.eyebrow" label="Chamada (texto pequeno acima do título)" maxLength={120} fieldClassName="span-2" />
        <F.TextArea name="hero.title" label="Título principal" rows={3} maxLength={200} help={<MarkupHelp />} fieldClassName="span-2" />
        <F.TextArea name="hero.lead" label="Texto de apresentação" rows={3} maxLength={500} fieldClassName="span-2" />
        <F.Text name="hero.primaryButton.label" label="Botão principal — texto" maxLength={60} help="Deixe em branco para esconder o botão." />
        <F.Text name="hero.primaryButton.href" label="Botão principal — link" maxLength={500} help={LINK_HELP} />
        <F.Text name="hero.secondaryButton.label" label="Botão secundário — texto" maxLength={60} help="Deixe em branco para esconder o botão." />
        <F.Text name="hero.secondaryButton.href" label="Botão secundário — link" maxLength={500} help={LINK_HELP} />
        <F.Text name="hero.medallionText" label="Texto do medalhão" maxLength={120} help="Frase curta exibida no selo circular ao lado do título." fieldClassName="span-2" />
      </FormSection>

      <StatsFields />

      <FormSection title="Seção Sobre" description="Apresentação da Academia, com texto, citação e imagem." columns={2}>
        <F.Text name="about.eyebrow" label="Chamada (texto pequeno acima do título)" maxLength={80} />
        <F.Text name="about.buttonLabel" label="Texto do botão" maxLength={60} help="Leva à aba Histórico. Em branco = sem botão." />
        <F.TextArea name="about.title" label="Título" rows={2} maxLength={160} help={<MarkupHelp />} fieldClassName="span-2" />
        <F.TextArea
          name="about.paragraphs"
          label="Texto"
          rows={8}
          maxLength={4000}
          help="Para começar um novo parágrafo, deixe uma linha em branco entre eles."
          fieldClassName="span-2"
        />
        <F.TextArea name="about.quote" label="Citação em destaque" rows={2} maxLength={300} fieldClassName="span-2" />
        <div className="span-2">
          <F.Image name="about.imageId" label="Imagem da seção" help="Foto da sede, de um evento ou do brasão." />
        </div>
      </FormSection>

      <FormSection title="Seção “Conheça a Academia” (atalhos)" description="Cartões que levam às outras abas do site.">
        <SectionHeadInline prefix="portal" />
        <div className="form-grid form-grid--2">
          <F.Text name="portal.cards.academicos" label="Cartão Acadêmicos — descrição" maxLength={120} />
          <F.Text name="portal.cards.presidentes" label="Cartão Presidentes — descrição" maxLength={120} />
          <F.Text name="portal.cards.diretoria" label="Cartão Diretoria — descrição" maxLength={120} />
          <F.Text name="portal.cards.insignias" label="Cartão Insígnias — descrição" maxLength={120} />
          <F.Text name="portal.cards.historico" label="Cartão Histórico — descrição" maxLength={120} />
        </div>
      </FormSection>

      <FormSection
        title="Vitrine das antologias"
        description="Livro aberto em destaque na página inicial, que o visitante pode folhear. Os livros são cadastrados na tela “Antologias”; aparece aberto o livro marcado como “destaque” (se nenhum estiver marcado, o primeiro da lista)."
        columns={2}
      >
        <F.Checkbox name="books.show" label="Exibir na página inicial" help="Desmarque para esconder a vitrine sem apagar os textos." fieldClassName="span-2" />
        <F.Text
          name="books.eyebrow"
          label="Chamada (texto pequeno acima do título)"
          maxLength={80}
          help="Aparece em letras maiúsculas douradas. Ex.: ANTOLOGIAS DA ACADEMIA"
        />
        <F.Text name="books.buttonLabel" label="Texto do botão" maxLength={60} help="Leva à aba Antologias. Em branco = sem botão." />
        <F.TextArea name="books.title" label="Título da seção" rows={2} maxLength={160} help={<MarkupHelp />} fieldClassName="span-2" />
        <F.TextArea name="books.subtitle" label="Subtítulo da seção" rows={2} maxLength={400} fieldClassName="span-2" />
      </FormSection>

      <SectionHeadFields prefix="news" title="Seção Notícias" description="Títulos acima das últimas notícias. As notícias em si vêm da tela Notícias." />
      <SectionHeadFields prefix="social" title="Seção Redes sociais" description="Títulos acima dos links para as redes. Os endereços ficam em Configurações gerais." />
    </>
  );
}

function SectionHeadInline({ prefix }: { prefix: 'portal' }) {
  return (
    <>
      <F.Text name={`${prefix}.eyebrow`} label="Chamada (texto pequeno acima do título)" maxLength={80} />
      <F.TextArea name={`${prefix}.title`} label="Título da seção" rows={2} maxLength={160} help={<MarkupHelp />} />
      <F.TextArea name={`${prefix}.subtitle`} label="Subtítulo da seção" rows={2} maxLength={400} />
    </>
  );
}

function StatsFields() {
  const { control } = useFormContext<HomeIn>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'stats' });
  return (
    <FormSection title="Números em destaque" description={`Até ${MAX_STATS} números exibidos em faixa (ex.: 40 — Cadeiras). Os números aparecem com animação de contagem.`}>
      {fields.length === 0 && <p className="hint">Nenhum número cadastrado: a faixa não será exibida.</p>}
      <ol className="repeat">
        {fields.map((f, i) => (
          <li key={f.id} className="repeat__item">
            <div className="repeat__head">
              <span className="repeat__title">Número {i + 1}</span>
              <div className="repeat__tools">
                <Button size="sm" variant="ghost" icon="up" iconOnly disabled={i === 0} onClick={() => move(i, i - 1)}>
                  {`Subir número ${i + 1}`}
                </Button>
                <Button size="sm" variant="ghost" icon="down" iconOnly disabled={i === fields.length - 1} onClick={() => move(i, i + 1)}>
                  {`Descer número ${i + 1}`}
                </Button>
                <Button size="sm" variant="ghost" icon="trash" onClick={() => remove(i)}>
                  Remover
                </Button>
              </div>
            </div>
            <div className="form-grid form-grid--stat">
              <F.Text name={`stats.${i}.value`} type="number" min={0} max={999999} step={1} label="Número" inputMode="numeric" />
              <F.Text name={`stats.${i}.label`} label="Legenda" maxLength={60} help="Ex.: Cadeiras, Anos de história" />
            </div>
          </li>
        ))}
      </ol>
      <div>
        <Button size="sm" icon="plus" disabled={fields.length >= MAX_STATS} onClick={() => append({ value: 0, label: '' })}>
          Adicionar número
        </Button>
      </div>
    </FormSection>
  );
}
