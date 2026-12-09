import { API, settingsSchema, type SettingsInput } from '@apl/shared';
import { useSingletonForm } from '../../hooks/useSingletonForm';
import { deepMerge, schemaDefaults } from '../../lib/schemaDefaults';
import { PUBLIC_SITE_URL } from '../../lib/site';
import { typedFields } from '../../components/form/FormFields';
import { FormSection } from '../../components/form/FormSection';
import { SingletonFormView } from '../../components/form/SingletonFormView';
import { ExternalButtonLink } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { MottoField } from './MottoField';

const F = typedFields<SettingsInput>();
const DEFAULTS = schemaDefaults(settingsSchema) as SettingsInput;

export function SettingsPage() {
  const s = useSingletonForm({
    queryKey: ['settings'],
    url: API.admin.settings,
    schema: settingsSchema,
    prepare: (data) => deepMerge(DEFAULTS, data),
    successMessage: 'Configurações salvas. O site já mostra as novas informações.',
  });

  return (
    <>
      <PageHeader
        title="Configurações gerais"
        description="Informações que aparecem em todas as páginas do site: nome, brasão, lema, contatos, redes sociais e rodapé."
        actions={<ExternalButtonLink href={PUBLIC_SITE_URL}>Ver site</ExternalButtonLink>}
      />
      <SingletonFormView {...s}>
        <FormSection title="Identidade" columns={2}>
          <F.Text name="siteName" label="Nome da instituição" required maxLength={120} help="Aparece no topo do site e no título das páginas." />
          <F.Text name="shortName" label="Sigla" required maxLength={20} help="Ex.: APLE" />
          <F.Text name="tagline" label="Frase de apresentação" maxLength={160} help="Aparece sob o nome, no topo do site. Ex.: Palmares · Terra dos Poetas" fieldClassName="span-2" />
          <div className="span-2">
            <F.Image
              name="logoId"
              label="Brasão / selo oficial"
              emptyText="Sem imagem: o site exibe o brasão oficial da APLE."
              help="Opcional: substitui o brasão oficial que já acompanha o site. De preferência uma imagem quadrada, com fundo transparente (PNG ou WEBP)."
            />
          </div>
        </FormSection>

        <FormSection title="Lema" description="Palavras do lema da Academia (até 5), exibidas no site na ordem abaixo.">
          <MottoField />
        </FormSection>

        <FormSection title="Buscadores (Google)">
          <F.TextArea
            name="seoDescription"
            label="Descrição do site"
            rows={3}
            maxLength={300}
            help="Resumo exibido pelo Google e ao compartilhar o site em redes sociais. Até 300 caracteres."
          />
        </FormSection>

        <FormSection title="Contato" columns={2}>
          <F.Text name="email" type="email" label="E-mail de contato" maxLength={160} />
          <F.Text name="city" label="Cidade" maxLength={160} help="Ex.: Palmares — Pernambuco" />
          <F.TextArea name="address" label="Endereço" rows={2} maxLength={300} fieldClassName="span-2" help="Opcional. Pressione Enter para quebrar a linha." />
        </FormSection>

        <FormSection
          title="Redes sociais"
          description="Cole o endereço completo de cada página (começando com https://). Deixe em branco para não exibir a rede."
          columns={2}
        >
          <F.Text name="instagramUrl" type="url" label="Instagram — endereço" placeholder="https://www.instagram.com/…" maxLength={500} />
          <F.Text name="instagramHandle" label="Instagram — nome exibido" placeholder="@academiapalmarense" maxLength={80} />
          <F.Text name="facebookUrl" type="url" label="Facebook — endereço" placeholder="https://www.facebook.com/…" maxLength={500} />
          <F.Text name="facebookHandle" label="Facebook — nome exibido" maxLength={80} />
          <F.Text name="youtubeUrl" type="url" label="YouTube — endereço" placeholder="https://www.youtube.com/…" maxLength={500} />
          <F.Text name="youtubeLabel" label="YouTube — nome exibido" maxLength={80} />
          <F.Text name="blogUrl" type="url" label="Blog — endereço" placeholder="https://…" maxLength={500} />
          <F.Text name="blogLabel" label="Blog — nome exibido" maxLength={80} />
        </FormSection>

        <FormSection title="Rodapé">
          <F.TextArea name="footerAbout" label="Texto sobre a Academia" rows={3} maxLength={600} help="Pequeno parágrafo exibido no rodapé de todas as páginas." />
          <div className="form-grid form-grid--2">
            <F.Text name="copyright" label="Direitos autorais" maxLength={200} help="Ex.: © 2026 Academia Palmarense de Letras" />
            <F.Text name="footerRight" label="Texto à direita" maxLength={200} help="Ex.: Palmares · Pernambuco · Brasil" />
          </div>
        </FormSection>
      </SingletonFormView>
    </>
  );
}
