import { z } from 'zod';
import ptBR from 'zod/v4/locales/pt-BR.js';

/**
 * Mensagens de validação em português simples para os casos comuns
 * (os schemas compartilhados já trazem mensagens próprias em vários campos).
 */
export function setupZodMessages() {
  z.config(ptBR());
  z.config({
    customError: (issue) => {
      switch (issue.code) {
        case 'too_small':
          if (issue.origin === 'string') return Number(issue.minimum) <= 1 ? 'Campo obrigatório' : `Use pelo menos ${issue.minimum} caracteres`;
          if (issue.origin === 'array') return `Adicione pelo menos ${issue.minimum} item(ns)`;
          if (issue.origin === 'number') return `O valor mínimo é ${issue.minimum}`;
          return undefined;
        case 'too_big':
          if (issue.origin === 'string') return `Use no máximo ${issue.maximum} caracteres`;
          if (issue.origin === 'array') return `No máximo ${issue.maximum} itens`;
          if (issue.origin === 'number') return `O valor máximo é ${issue.maximum}`;
          return undefined;
        case 'invalid_type':
          if (issue.expected === 'number') return 'Informe um número';
          if (issue.expected === 'date') return 'Informe uma data válida';
          return 'Valor inválido';
        default:
          return undefined;
      }
    },
  });
}
