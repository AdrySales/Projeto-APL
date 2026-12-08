import { z } from 'zod';
import { mediaRefSchema, optionalText, optionalUrl, requiredText } from './common';

/** Ícones vetoriais usados quando a insígnia não tem imagem. */
export const INSIGNIA_ICONS = ['seal', 'cert', 'music', 'flag'] as const;
export const INSIGNIA_ICON_LABELS: Record<(typeof INSIGNIA_ICONS)[number], string> = {
  seal: 'Selo da Academia',
  cert: 'Certificado',
  music: 'Nota musical',
  flag: 'Bandeira',
};

export const insigniaSchema = z.object({
  tag: optionalText(80), // ex.: "Comenda · 2016"
  title: requiredText(160),
  description: optionalText(3000),
  imageId: mediaRefSchema,
  icon: z.enum(INSIGNIA_ICONS).default('cert'),
  linkUrl: optionalUrl,
  linkLabel: optionalText(80),
});
export type InsigniaInput = z.input<typeof insigniaSchema>;

export interface Insignia {
  id: string;
  tag: string;
  title: string;
  description: string;
  imageId: string | null;
  icon: (typeof INSIGNIA_ICONS)[number];
  linkUrl: string;
  linkLabel: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}
