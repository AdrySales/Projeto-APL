import { useEffect, useRef, useState } from 'react';
import { useFieldArray, useFormContext, useWatch, type FieldValues, type Path } from 'react-hook-form';
import { FormText, FormTextArea } from '../../components/form/FormFields';
import { FormSection } from '../../components/form/FormSection';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { SortableList } from '../../components/ui/SortableList';

const MAX_PAGES = 200;
const MAX_TEXT = 30_000;

interface PageValue {
  title?: string;
  text?: string;
}
type WithPages = FieldValues & { pages: PageValue[] };

/** Primeira linha com texto (para o cartão recolhido). */
function firstLine(text: string | undefined): string {
  const line = (text ?? '').split(/\r?\n/).find((l) => l.trim()) ?? '';
  return line.replace(/\*/g, '').trim();
}

/** Descobre de onde para onde um item foi movido, comparando as duas ordens. */
function findMove(before: string[], after: string[]): [number, number] | null {
  const first = before.findIndex((id, i) => after[i] !== id);
  if (first < 0) return null;
  let last = before.length - 1;
  while (last > first && before[last] === after[last]) last--;
  return after[first] === before[last] ? [last, first] : [first, last];
}

/** Ajuda sobre o formato do texto das páginas. */
export function PageTextHelp() {
  return (
    <>
      Deixe uma <strong>linha em branco</strong> entre parágrafos. Uma quebra de linha simples (Enter) é mantida — ideal para os versos de um poema. Escreva{' '}
      <code>*palavra*</code> (entre asteriscos) para deixá-la em <em>itálico</em>. Textos longos são divididos automaticamente em várias folhas do livro.
    </>
  );
}

/**
 * Páginas de leitura do livro (sumário, prefácio, trechos...): lista repetível,
 * com cartões que abrem e fecham, arrastar para reordenar, adicionar e remover.
 */
export function BookPagesField() {
  const { control, formState, getFieldState } = useFormContext<WithPages>();
  const { fields, append, remove, move } = useFieldArray({ control, name: 'pages' as never });
  const values = (useWatch({ control, name: 'pages' as Path<WithPages> }) as PageValue[] | undefined) ?? [];
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [toRemove, setToRemove] = useState<number | null>(null);

  const hasError = (i: number) => Boolean(getFieldState(`pages.${i}` as Path<WithPages>, formState).error);
  const isOpen = (id: string, i: number) => open.has(id) || hasError(i);
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // O id da página nova só existe depois do append: abre a última assim que ela aparece.
  const openNew = useRef(false);
  useEffect(() => {
    const last = fields[fields.length - 1];
    if (openNew.current && last) {
      openNew.current = false;
      setOpen((prev) => new Set(prev).add(last.id));
    }
  }, [fields]);
  const add = () => {
    openNew.current = true;
    append({ title: '', text: '' } as never, { focusName: undefined, shouldFocus: false });
  };

  const askRemove = (i: number) => {
    const v = values[i];
    if ((v?.text ?? '').trim() || (v?.title ?? '').trim()) setToRemove(i);
    else remove(i);
  };

  const ids = fields.map((f) => f.id);
  const handleReorder = (next: string[]) => {
    const m = findMove(ids, next);
    if (m) move(m[0], m[1]);
  };

  const arrayError = (formState.errors.pages as { message?: string; root?: { message?: string } } | undefined)?.message
    ?? (formState.errors.pages as { root?: { message?: string } } | undefined)?.root?.message;
  const removing = toRemove !== null ? values[toRemove] : undefined;

  return (
    <FormSection
      title="Páginas de leitura"
      description={
        <>
          Sumário, prefácio, apresentação, trechos ou poemas que o visitante pode ler no livro aberto do site, na ordem abaixo. <PageTextHelp />
        </>
      }
    >
      {fields.length === 0 ? (
        <EmptyState icon="bookOpen" title="Nenhuma página de leitura">
          O site mostra a capa e a apresentação do livro. Adicione páginas para que o visitante possa folheá-lo.
        </EmptyState>
      ) : (
        <>
          <div className="book-pages__bar">
            <span className="hint">
              {fields.length === 1 ? '1 página' : `${fields.length} páginas`} · arraste pela alça <span aria-hidden="true">⠿</span> ou use as setas para mudar a ordem.
            </span>
            <span className="book-pages__bulk">
              <Button size="sm" variant="ghost" onClick={() => setOpen(new Set(ids))}>
                Abrir todas
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setOpen(new Set())}>
                Fechar todas
              </Button>
            </span>
          </div>
          <SortableList
            items={fields}
            onReorder={handleReorder}
            itemName={(f) => {
              const i = ids.indexOf(f.id);
              return `página ${i + 1}${values[i]?.title ? ` (${values[i]!.title})` : ''}`;
            }}
            renderItem={(f, i) => {
              const v = values[i] ?? {};
              const expanded = isOpen(f.id, i);
              const preview = firstLine(v.text);
              const chars = (v.text ?? '').length;
              const panelId = `book-page-${f.id}`;
              return (
                <div className={['book-page', expanded && 'is-open', hasError(i) && 'has-error'].filter(Boolean).join(' ')}>
                  <div className="book-page__head">
                    <button type="button" className="book-page__toggle" aria-expanded={expanded} aria-controls={panelId} onClick={() => toggle(f.id)}>
                      <span className="book-page__num">{i + 1}</span>
                      <span className="book-page__text">
                        <span className="book-page__title">{v.title?.trim() || 'Página sem título'}</span>
                        <span className="book-page__preview">{preview || <em>Sem texto ainda</em>}</span>
                      </span>
                      <span className="book-page__chev" aria-hidden="true">
                        {expanded ? '▴' : '▾'}
                      </span>
                      <span className="sr-only">{expanded ? ' (fechar)' : ' (abrir para editar)'}</span>
                    </button>
                    <Button size="sm" variant="ghost" icon="trash" iconOnly className="btn--danger-text" onClick={() => askRemove(i)}>
                      {`Remover página ${i + 1}`}
                    </Button>
                  </div>
                  {expanded && (
                    <div id={panelId} className="book-page__body">
                      <FormText name={`pages.${i}.title`} label="Título da página" maxLength={160} help="Opcional. Ex.: Sumário, Prefácio, Apresentação, “Canto da terra”." />
                      <FormTextArea
                        name={`pages.${i}.text`}
                        label="Texto"
                        rows={16}
                        maxLength={MAX_TEXT}
                        className="book-page__area"
                        help={`${chars.toLocaleString('pt-BR')} de ${MAX_TEXT.toLocaleString('pt-BR')} caracteres. Linha em branco = novo parágrafo · Enter = quebra de linha (versos) · *itálico*.`}
                      />
                    </div>
                  )}
                </div>
              );
            }}
          />
        </>
      )}
      {arrayError && (
        <p className="field__error" role="alert">
          {arrayError}
        </p>
      )}
      <div>
        <Button size="sm" icon="plus" disabled={fields.length >= MAX_PAGES} onClick={add}>
          Adicionar página
        </Button>
        {fields.length >= MAX_PAGES && <span className="hint"> Limite de {MAX_PAGES} páginas atingido.</span>}
      </div>

      <ConfirmDialog
        open={toRemove !== null}
        title="Remover esta página?"
        danger
        confirmLabel="Remover página"
        onConfirm={() => {
          if (toRemove !== null) remove(toRemove);
          setToRemove(null);
        }}
        onCancel={() => setToRemove(null)}
      >
        <p>
          A página <strong>{removing?.title?.trim() || (toRemove !== null ? `nº ${toRemove + 1}` : '')}</strong> e todo o seu texto serão retirados do livro. A
          remoção só vale depois de salvar o livro.
        </p>
      </ConfirmDialog>
    </FormSection>
  );
}
