import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '../../lib/api';

/**
 * Leva os erros de validação da API (400, `details` = { campo: [mensagens] })
 * para os campos do formulário. Retorna true se havia erros por campo.
 */
export function applyServerErrors<T extends FieldValues>(err: unknown, setError: UseFormSetError<T>): boolean {
  if (!(err instanceof ApiError)) return false;
  const fields = err.fieldErrors;
  if (!fields) {
    setError('root.server', { type: 'server', message: err.message });
    return false;
  }
  const lines: string[] = [];
  for (const [key, messages] of Object.entries(fields)) {
    const message = messages.join(' ');
    setError(key as Path<T>, { type: 'server', message });
    lines.push(message);
  }
  setError('root.server', { type: 'server', message: 'Verifique os campos destacados em vermelho.' });
  return lines.length > 0;
}
