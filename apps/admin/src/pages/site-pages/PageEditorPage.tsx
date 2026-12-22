import type { ReactNode } from 'react';
import { NavLink, useParams } from 'react-router';
import type { FieldValues } from 'react-hook-form';
import type { z } from 'zod';
import {
  API,
  PAGE_KEYS,
  PAGE_LABELS,
  academicosPageSchema,
  acervoPageContentSchema,
  diretoriaPageSchema,
  galeriaPageSchema,
  historicoPageSchema,
  homePageSchema,
  insigniasPageSchema,
  isPageKey,
  livrosPageSchema,
  noticiasPageSchema,
  presidentesPageSchema,
  type PageKey,
} from '@apl/shared';
import { useSingletonForm } from '../../hooks/useSingletonForm';
import { deepMerge, schemaDefaults } from '../../lib/schemaDefaults';
import { PAGE_PATHS, siteUrl } from '../../lib/site';
import { SingletonFormView } from '../../components/form/SingletonFormView';
import { ExternalButtonLink } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { NotFoundPage } from '../NotFoundPage';
import {
  AcademicosFields,
  AcervoFields,
  DiretoriaFields,
  GaleriaFields,
  HistoricoFields,
  InsigniasFields,
  LivrosFields,
  NoticiasFields,
  PresidentesFields,
} from './InnerPagesFields';
import { HomeFields } from './HomeFields';

const DESCRIPTIONS: Record<PageKey, string> = {
  inicio: 'Textos e imagens da página inicial: abertura, números em destaque, seção “Sobre” e títulos das seções.',
  academicos: 'Textos da aba Acadêmicos e Patronos. As cadeiras e os membros são editados em suas próprias telas.',
  presidentes: 'Textos da Galeria dos Presidentes. Os presidentes são cadastrados na tela “Presidentes”.',
  diretoria: 'Textos da aba Diretoria. As diretorias são cadastradas na tela “Diretorias”.',
  insignias: 'Textos da aba Insígnias. As insígnias são cadastradas na tela “Insígnias”.',
  historico: 'Textos da aba Histórico. Os marcos são cadastrados em “Linha do tempo”.',
  noticias: 'Textos do topo da aba Notícias. As notícias são escritas na tela “Notícias”.',
  galeria: 'Textos do topo da Galeria de Fotos. Os álbuns são criados na tela “Galeria de Fotos”.',
  acervo: 'Textos da aba Acervo. Os documentos e textos do acervo são cadastrados na tela “Acervo”.',
  livros: 'Textos do topo da aba Antologias. As antologias são cadastradas na tela “Antologias”.',
};

/** Conteúdo salvo pode vir direto ou embrulhado em { content }. */
function unwrap(data: unknown): unknown {
  if (data && typeof data === 'object' && 'content' in data && !('hero' in data)) return (data as { content: unknown }).content;
  return data;
}

function PageForm<TIn extends FieldValues, TOut>({ pageKey, schema, children }: { pageKey: PageKey; schema: z.ZodType<TOut, TIn>; children: ReactNode }) {
  const s = useSingletonForm({
    queryKey: ['page', pageKey],
    url: API.admin.page(pageKey),
    schema,
    prepare: (data) => deepMerge(schemaDefaults(schema) as TIn, unwrap(data)),
    successMessage: `Textos da aba “${PAGE_LABELS[pageKey]}” salvos.`,
  });
  return <SingletonFormView {...s}>{children}</SingletonFormView>;
}

/** Um formulário explícito por aba (o `never` garante que nenhuma aba nova fique sem editor). */
function editorFor(key: PageKey): ReactNode {
  switch (key) {
    case 'inicio':
      return (
        <PageForm key={key} pageKey={key} schema={homePageSchema}>
          <HomeFields />
        </PageForm>
      );
    case 'academicos':
      return (
        <PageForm key={key} pageKey={key} schema={academicosPageSchema}>
          <AcademicosFields />
        </PageForm>
      );
    case 'presidentes':
      return (
        <PageForm key={key} pageKey={key} schema={presidentesPageSchema}>
          <PresidentesFields />
        </PageForm>
      );
    case 'diretoria':
      return (
        <PageForm key={key} pageKey={key} schema={diretoriaPageSchema}>
          <DiretoriaFields />
        </PageForm>
      );
    case 'insignias':
      return (
        <PageForm key={key} pageKey={key} schema={insigniasPageSchema}>
          <InsigniasFields />
        </PageForm>
      );
    case 'historico':
      return (
        <PageForm key={key} pageKey={key} schema={historicoPageSchema}>
          <HistoricoFields />
        </PageForm>
      );
    case 'noticias':
      return (
        <PageForm key={key} pageKey={key} schema={noticiasPageSchema}>
          <NoticiasFields />
        </PageForm>
      );
    case 'galeria':
      return (
        <PageForm key={key} pageKey={key} schema={galeriaPageSchema}>
          <GaleriaFields />
        </PageForm>
      );
    case 'acervo':
      return (
        <PageForm key={key} pageKey={key} schema={acervoPageContentSchema}>
          <AcervoFields />
        </PageForm>
      );
    case 'livros':
      return (
        <PageForm key={key} pageKey={key} schema={livrosPageSchema}>
          <LivrosFields />
        </PageForm>
      );
    default: {
      const missing: never = key;
      return missing;
    }
  }
}

export function PageEditorPage() {
  const { key = '' } = useParams();
  if (!isPageKey(key)) return <NotFoundPage />;

  return (
    <>
      <PageHeader
        title={`Textos da página: ${PAGE_LABELS[key]}`}
        description={DESCRIPTIONS[key]}
        breadcrumbs={[{ label: 'Abas do site' }, { label: PAGE_LABELS[key] }]}
        actions={<ExternalButtonLink href={siteUrl(PAGE_PATHS[key])}>Ver esta página no site</ExternalButtonLink>}
      />
      <nav className="tabs" aria-label="Abas do site">
        {PAGE_KEYS.map((k) => (
          <NavLink key={k} to={`/paginas/${k}`} className="tabs__link">
            {PAGE_LABELS[k]}
          </NavLink>
        ))}
      </nav>
      {editorFor(key)}
    </>
  );
}
