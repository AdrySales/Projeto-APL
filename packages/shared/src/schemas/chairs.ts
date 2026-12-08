import { z } from 'zod';
import { mediaRefSchema, optionalText } from './common';

/** As 40 cadeiras do plenário (registros fixos, numerados de 1 a 40). */
export const CHAIR_COUNT = 40;

export const chairSchema = z.object({
  occupantName: optionalText(160), // acadêmico ocupante
  occupantPhotoId: mediaRefSchema,
  occupantBio: z.string().max(60_000).default(''), // biografia do acadêmico (página própria); linha em branco separa parágrafos
  patronName: optionalText(160),
  patronLife: optionalText(60), // ex.: "1876 – 1908"
  patronBio: optionalText(3000), // resumo exibido no plenário e no cartão do patrono
  patronFullBio: z.string().max(60_000).default(''), // biografia completa (página do patrono); linha em branco separa parágrafos
  patronPhotoId: mediaRefSchema,
});
export type ChairInput = z.input<typeof chairSchema>;

export interface Chair {
  id: string;
  number: number;
  occupantName: string;
  occupantPhotoId: string | null;
  occupantBio: string;
  patronName: string;
  patronLife: string;
  patronBio: string;
  patronFullBio: string;
  patronPhotoId: string | null;
  updatedAt: string;
}

/** Uma cadeira é "publicada" quando tem ocupante ou patrono preenchido. */
export const isChairFilled = (c: Pick<Chair, 'occupantName' | 'patronName'>) =>
  Boolean(c.occupantName.trim() || c.patronName.trim());
