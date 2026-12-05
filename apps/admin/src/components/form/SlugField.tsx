import { useEffect, useRef } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { slugify } from '@apl/shared';
import { FormText } from './FormFields';

interface SlugFieldProps {
  /** Caminho público antes do slug, ex.: "/noticias/". */
  basePath: string;
  name?: string;
  sourceName?: string;
  label?: string;
}

/** Endereço (slug) gerado a partir do título enquanto não for editado à mão. */
export function SlugField({ basePath, name = 'slug', sourceName = 'title', label = 'Endereço no site (slug)' }: SlugFieldProps) {
  const { setValue, getValues, getFieldState } = useFormContext();
  const source = useWatch({ name: sourceName }) as string | undefined;
  const slug = useWatch({ name }) as string | undefined;
  const lastAuto = useRef<string | null>(null);

  useEffect(() => {
    const current = (getValues(name) as string | undefined) ?? '';
    const auto = slugify(source ?? '');
    // Acompanha o título se o endereço está vazio ou ainda é o gerado automaticamente.
    const following = current === '' || current === lastAuto.current || (lastAuto.current === null && current === auto);
    if (following && current !== auto && !getFieldState(name).isTouched) {
      setValue(name, auto, { shouldDirty: true, shouldValidate: false });
    }
    lastAuto.current = auto;
  }, [source, name, getValues, setValue, getFieldState]);

  return (
    <FormText
      name={name}
      label={label}
      maxLength={200}
      help={
        <>
          Gerado automaticamente a partir do título. Apenas letras minúsculas, números e hífens. Endereço no site:{' '}
          <code>
            {basePath}
            {slug || 'endereco'}
          </code>
        </>
      }
    />
  );
}
