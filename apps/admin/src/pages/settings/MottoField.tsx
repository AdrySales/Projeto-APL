import { Controller, useFormContext } from 'react-hook-form';
import type { SettingsInput } from '@apl/shared';
import { Button } from '../../components/ui/Button';

const MAX = 5;

/** Lista editável de palavras do lema (adicionar / remover / reordenar). */
export function MottoField() {
  const { control } = useFormContext<SettingsInput>();
  return (
    <Controller
      control={control}
      name="motto"
      render={({ field, fieldState }) => {
        const words = Array.isArray(field.value) ? field.value : [];
        const errs = (Array.isArray(fieldState.error) ? fieldState.error : []) as ({ message?: string } | undefined)[];
        const set = (next: string[]) => field.onChange(next);
        return (
          <div className="motto">
            {words.length === 0 && <p className="hint">Nenhuma palavra. O lema não será exibido.</p>}
            <ol className="motto__list">
              {words.map((w, i) => (
                <li key={i} className="motto__item">
                  <div className="motto__row">
                    <span className="motto__num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <input
                      className={['input', errs[i] && 'input--error'].filter(Boolean).join(' ')}
                      value={w}
                      maxLength={40}
                      aria-label={`Palavra ${i + 1} do lema`}
                      aria-invalid={errs[i] ? true : undefined}
                      onChange={(e) => set(words.map((x, j) => (j === i ? e.target.value : x)))}
                      onBlur={field.onBlur}
                    />
                    <Button size="sm" variant="ghost" icon="up" iconOnly disabled={i === 0} onClick={() => set(swap(words, i, i - 1))}>
                      {`Subir palavra ${i + 1}`}
                    </Button>
                    <Button size="sm" variant="ghost" icon="down" iconOnly disabled={i === words.length - 1} onClick={() => set(swap(words, i, i + 1))}>
                      {`Descer palavra ${i + 1}`}
                    </Button>
                    <Button size="sm" variant="ghost" icon="trash" iconOnly onClick={() => set(words.filter((_, j) => j !== i))}>
                      {`Remover palavra ${i + 1}`}
                    </Button>
                  </div>
                  {errs[i]?.message && (
                    <p className="field__error" role="alert">
                      {errs[i]?.message === 'Campo obrigatório' ? 'Preencha ou remova esta palavra.' : errs[i]?.message}
                    </p>
                  )}
                </li>
              ))}
            </ol>
            {!Array.isArray(fieldState.error) && fieldState.error?.message && (
              <p className="field__error" role="alert">
                {fieldState.error.message}
              </p>
            )}
            <Button size="sm" icon="plus" disabled={words.length >= MAX} onClick={() => set([...words, ''])}>
              Adicionar palavra
            </Button>
            <p className="field__help">Até {MAX} palavras, com no máximo 40 letras cada. Ex.: Respeito · Amor · Harmonia</p>
          </div>
        );
      }}
    />
  );
}

function swap<T>(arr: T[], a: number, b: number): T[] {
  const next = [...arr];
  [next[a], next[b]] = [next[b]!, next[a]!];
  return next;
}
