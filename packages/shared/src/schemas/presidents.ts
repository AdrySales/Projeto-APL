import { z } from 'zod';
import { mediaRefSchema, optionalText, requiredText } from './common';

/** Galeria dos Presidentes. */
export const presidentSchema = z.object({
  name: requiredText(160),
  term: optionalText(60), // ex.: "2020 – 2022"
  description: optionalText(1000),
  photoId: mediaRefSchema, // sem foto = retrato com as iniciais
  isCurrent: z.boolean().default(false),
  badge: optionalText(60), // texto da faixa; vazio = "Nº Presidente" automático
});
export type PresidentInput = z.input<typeof presidentSchema>;

export interface President {
  id: string;
  name: string;
  term: string;
  description: string;
  photoId: string | null;
  isCurrent: boolean;
  badge: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}
