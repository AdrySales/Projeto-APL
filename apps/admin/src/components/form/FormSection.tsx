import type { ReactNode } from 'react';

interface FormSectionProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  /** Colunas da grade interna (1 ou 2). */
  columns?: 1 | 2;
}

/** Grupo de campos com título (fieldset/legend). */
export function FormSection({ title, description, children, columns = 1 }: FormSectionProps) {
  return (
    <fieldset className="form-section">
      <legend className="form-section__title">{title}</legend>
      {description && <p className="form-section__desc">{description}</p>}
      <div className={`form-grid form-grid--${columns}`}>{children}</div>
    </fieldset>
  );
}

/** Ajuda padrão sobre a marcação dos títulos (*destaque* e quebras de linha). */
export function MarkupHelp({ lineBreaks = true }: { lineBreaks?: boolean }) {
  return (
    <>
      Escreva <code>*palavra*</code> (entre asteriscos) para destacá-la em <em className="gold">itálico dourado</em>
      {lineBreaks ? '. Pressione Enter para quebrar a linha.' : '.'}
    </>
  );
}
