import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { Controller, useFormContext, type FieldValues, type Path } from 'react-hook-form';
import { Checkbox, Select, TextArea, TextInput, type SelectOption } from '../ui/Field';
import { ImageField } from '../media/ImageField';
import { GalleryField } from '../media/GalleryField';
import { AudioField } from '../media/AudioField';
import { RichTextEditor } from '../editor/RichTextEditor';

/*
 * Campos ligados ao formulário (react-hook-form via FormProvider).
 * Cada um registra-se pelo "name" e mostra sozinho a mensagem de erro.
 * Use `typedFields<Valores>()` para ter os nomes verificados pelo TypeScript.
 */

interface Base {
  name: string;
  label: ReactNode;
  help?: ReactNode;
}

function useFieldError(name: string): string | undefined {
  const { getFieldState, formState } = useFormContext();
  const err = getFieldState(name, formState).error;
  return err?.message ?? (err as { root?: { message?: string } } | undefined)?.root?.message;
}

type TextProps = Base & Omit<ComponentProps<'input'>, 'name' | 'children'> & { fieldClassName?: string };

export function FormText({ name, type, ...rest }: TextProps) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  return <TextInput type={type} error={error} {...rest} {...register(name, type === 'number' ? { valueAsNumber: true } : undefined)} />;
}

type AreaProps = Base & Omit<ComponentProps<'textarea'>, 'name' | 'children'> & { fieldClassName?: string };

export function FormTextArea({ name, ...rest }: AreaProps) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  return <TextArea error={error} {...rest} {...register(name)} />;
}

type CheckProps = Base & Omit<ComponentProps<'input'>, 'name' | 'type' | 'children'> & { fieldClassName?: string };

export function FormCheckbox({ name, ...rest }: CheckProps) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  return <Checkbox error={error} {...rest} {...register(name)} />;
}

type SelectProps = Base & Omit<ComponentProps<'select'>, 'name' | 'children'> & { options: SelectOption[]; fieldClassName?: string };

export function FormSelect({ name, ...rest }: SelectProps) {
  const { register } = useFormContext();
  const error = useFieldError(name);
  return <Select error={error} {...rest} {...register(name)} />;
}

export function FormImage({ name, label, help, emptyText }: Base & { emptyText?: string }) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <ImageField
          label={label}
          help={help}
          emptyText={emptyText}
          error={fieldState.error?.message}
          value={(field.value as string | null | undefined) ?? null}
          onChange={(id) => field.onChange(id)}
        />
      )}
    />
  );
}

export function FormAudio({ name, label, help }: Base) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <AudioField
          label={label}
          help={help}
          error={fieldState.error?.message}
          value={(field.value as string | null | undefined) ?? null}
          onChange={(id) => field.onChange(id)}
        />
      )}
    />
  );
}

export function FormGallery({ name, label, help, max }: Base & { max?: number }) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <GalleryField
          label={label}
          help={help}
          max={max}
          error={fieldState.error?.message}
          value={Array.isArray(field.value) ? (field.value as string[]) : []}
          onChange={(ids) => field.onChange(ids)}
        />
      )}
    />
  );
}

export function FormRichText({ name, label, help }: Base) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <RichTextEditor
          label={label}
          help={help}
          error={fieldState.error?.message}
          value={typeof field.value === 'string' ? field.value : ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
        />
      )}
    />
  );
}

type Typed<P, T extends FieldValues> = (props: Omit<P, 'name'> & { name: Path<T> }) => ReactElement;

/** Mesmos campos, com os nomes verificados contra o tipo do formulário. */
export function typedFields<T extends FieldValues>() {
  return {
    Text: FormText as Typed<TextProps, T>,
    TextArea: FormTextArea as Typed<AreaProps, T>,
    Checkbox: FormCheckbox as Typed<CheckProps, T>,
    Select: FormSelect as Typed<SelectProps, T>,
    Image: FormImage as Typed<Base & { emptyText?: string }, T>,
    Gallery: FormGallery as Typed<Base & { max?: number }, T>,
    Audio: FormAudio as Typed<Base, T>,
    RichText: FormRichText as Typed<Base, T>,
  };
}
