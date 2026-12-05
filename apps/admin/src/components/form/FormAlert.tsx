import { useFormContext } from 'react-hook-form';
import { Icon } from '../ui/Icon';

/** Resumo de erros: aparece quando a validação falha (no navegador ou na API). */
export function FormAlert() {
  const { formState } = useFormContext();
  const server = formState.errors.root?.server?.message;
  const count = Object.keys(formState.errors).filter((k) => k !== 'root').length;
  // Só aparece depois de uma tentativa de salvar (os erros por campo já aparecem ao sair de cada campo).
  if (!server && (count === 0 || formState.submitCount === 0)) return null;
  return (
    <div className="alert alert--error" role="alert">
      <Icon name="alert" size={20} />
      <div>
        <strong>Não foi possível salvar.</strong>{' '}
        {server ?? 'Verifique os campos destacados em vermelho.'}
      </div>
    </div>
  );
}
