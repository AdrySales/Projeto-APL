import { z } from 'zod';
import { mediaRefSchema, optionalText, requiredText } from './common';
import { slugSchema } from './slug';

/** Álbuns da Galeria de Fotos (um por evento). */
export const albumSchema = z.object({
  title: requiredText(200),
  slug: slugSchema, // vazio = gerado a partir do título
  date: z.coerce.date().nullable().default(null), // data do evento (opcional)
  description: optionalText(2000),
  coverId: mediaRefSchema, // vazio = primeira foto
  photoIds: z.array(z.string().min(1)).max(1000).default([]),
  published: z.boolean().default(true),
});
export type AlbumInput = z.input<typeof albumSchema>;

export interface Album {
  id: string;
  title: string;
  slug: string;
  date: string | null;
  description: string;
  coverId: string | null;
  photoIds: string[];
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}
