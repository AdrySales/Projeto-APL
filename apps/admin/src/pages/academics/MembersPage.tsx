import type { Member } from '@apl/shared';
import { useSaveItem } from '../../hooks/useCollection';
import { errorMessage } from '../../lib/api';
import { CollectionListPage } from '../../components/CollectionListPage';
import { Badge } from '../../components/ui/Badge';
import { Button, ButtonLink } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';

export function MembersPage() {
  const save = useSaveItem<Member>('members');
  const toast = useToast();

  const toggleVisible = (m: Member) =>
    save.mutate(
      { id: m.id, body: { name: m.name, description: m.description, photoId: m.photoId, visible: !m.visible } },
      {
        onSuccess: (saved) => toast.success(saved.visible ? `${saved.name} agora aparece no site.` : `${saved.name} foi ocultado(a) do site.`),
        onError: (err) => toast.error(errorMessage(err)),
      },
    );

  return (
    <CollectionListPage<Member>
      collection="members"
      title="Membros"
      description="Quadro de membros exibido na aba Acadêmicos e Patronos. Membros ocultos ficam guardados, mas não aparecem no site."
      breadcrumbs={[{ label: 'Acadêmicos e Patronos' }, { label: 'Membros' }]}
      icon="users"
      newPath="/academicos/membros/novo"
      newLabel="Novo membro"
      editPath={(m) => `/academicos/membros/${m.id}`}
      headerActions={
        <ButtonLink to="/paginas/academicos" icon="layers">
          Textos da página
        </ButtonLink>
      }
      row={(m) => ({
        title: m.name,
        subtitle: m.description,
        imageId: m.photoId,
        badges: m.visible ? undefined : <Badge tone="warning">Oculto</Badge>,
      })}
      rowActions={(m) => (
        <Button size="sm" variant="ghost" icon={m.visible ? 'eyeOff' : 'eye'} onClick={() => toggleVisible(m)} disabled={save.isPending}>
          {m.visible ? 'Ocultar' : 'Mostrar'}
        </Button>
      )}
      emptyTitle="Nenhum membro cadastrado"
      emptyText="Cadastre os membros da Academia para exibi-los no site."
      itemNoun="este membro"
    />
  );
}
