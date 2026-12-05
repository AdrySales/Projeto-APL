import { z } from 'zod';
import { mediaRefSchema, optionalText, requiredText } from './common';

/**
 * Diretorias (gestões). Uma é marcada como atual (isCurrent) e aparece em destaque;
 * as demais aparecem em "Diretorias anteriores".
 */
export const boardMemberSchema = z.object({
  role: requiredText(80), // ex.: "Presidente"
  name: requiredText(160),
  subtitle: optionalText(200), // ex.: "Cadeira 35 · Patrono José Lagreca"
  photoId: mediaRefSchema,
  highlight: z.boolean().default(false), // destaque (cartões grandes no topo)
});

export const councilSchema = z.object({
  title: requiredText(120), // ex.: "Conselho Fiscal"
  items: z.array(z.string().trim().min(1).max(200)).default([]),
});

export const boardSchema = z.object({
  title: requiredText(120), // ex.: "Biênio 2026–2028"
  description: optionalText(400), // ex.: "eleita em Assembleia Geral em ..."
  isCurrent: z.boolean().default(false),
  members: z.array(boardMemberSchema).default([]),
  councils: z.array(councilSchema).default([]),
  imageId: mediaRefSchema, // foto da diretoria/assembleia
});
export type BoardInput = z.input<typeof boardSchema>;
export type BoardMember = z.infer<typeof boardMemberSchema>;
export type Council = z.infer<typeof councilSchema>;

export interface Board {
  id: string;
  title: string;
  description: string;
  isCurrent: boolean;
  members: BoardMember[];
  councils: Council[];
  imageId: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}
