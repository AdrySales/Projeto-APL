import { useId, type ComponentProps, type ReactNode } from 'react';

interface FieldMeta {
  label: ReactNode;
  help?: ReactNode;
  error?: string;
  required?: boolean;
}

interface FieldShellProps extends FieldMeta {
  id: string;
  children: ReactNode;
  className?: string;
}

/** Rótulo + controle + texto de ajuda + mensagem de erro. */
export function FieldShell({ id, label, help, error, required, children, className }: FieldShellProps) {
  return (
    <div className={['field', error && 'field--error', className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className="field__label">
        {label}
        {required && (
          <span className="field__req" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {help && (
        <p id={`${id}-help`} className="field__help">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Atributos de acessibilidade ligando o controle à ajuda e ao erro. */
export function describedBy(id: string, help?: ReactNode, error?: string) {
  const ids = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ');
  return { 'aria-describedby': ids || undefined, 'aria-invalid': error ? true : undefined } as const;
}

type InputProps = FieldMeta & Omit<ComponentProps<'input'>, 'children'> & { fieldClassName?: string };

export function TextInput({ label, help, error, required, id, fieldClassName, className, ...rest }: InputProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} help={help} error={error} required={required} className={fieldClassName}>
      <input id={fid} className={['input', className].filter(Boolean).join(' ')} required={required} {...describedBy(fid, help, error)} {...rest} />
    </FieldShell>
  );
}

type TextAreaProps = FieldMeta & ComponentProps<'textarea'> & { fieldClassName?: string };

export function TextArea({ label, help, error, required, id, fieldClassName, className, rows = 4, ...rest }: TextAreaProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} help={help} error={error} required={required} className={fieldClassName}>
      <textarea
        id={fid}
        rows={rows}
        className={['input input--area', className].filter(Boolean).join(' ')}
        required={required}
        {...describedBy(fid, help, error)}
        {...rest}
      />
    </FieldShell>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

type SelectProps = FieldMeta & Omit<ComponentProps<'select'>, 'children'> & { options: SelectOption[]; fieldClassName?: string };

export function Select({ label, help, error, required, id, options, fieldClassName, className, ...rest }: SelectProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} help={help} error={error} required={required} className={fieldClassName}>
      <select id={fid} className={['input input--select', className].filter(Boolean).join(' ')} {...describedBy(fid, help, error)} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

type CheckboxProps = Omit<FieldMeta, 'required'> & Omit<ComponentProps<'input'>, 'type' | 'children'> & { fieldClassName?: string };

/** Caixa de seleção com rótulo ao lado (estilo "interruptor"). */
export function Checkbox({ label, help, error, id, fieldClassName, className, ...rest }: CheckboxProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className={['field field--check', error && 'field--error', fieldClassName].filter(Boolean).join(' ')}>
      <label htmlFor={fid} className="check">
        <input id={fid} type="checkbox" className={['check__input', className].filter(Boolean).join(' ')} {...describedBy(fid, help, error)} {...rest} />
        <span className="check__box" aria-hidden="true" />
        <span className="check__label">{label}</span>
      </label>
      {help && (
        <p id={`${fid}-help`} className="field__help">
          {help}
        </p>
      )}
      {error && (
        <p id={`${fid}-error`} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
