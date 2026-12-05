import { z } from 'zod';
import { mediaRefSchema, optionalText, requiredText } from './common';

/** Membros da Academia (quadro acadêmico exibido em lista). */
export const memberSchema = z.object({
  name: requiredText(160),
  description: optionalText(500),
  photoId: mediaRefSchema,
  visible: z.boolean().default(true),
});
export type MemberInput = z.input<typeof memberSchema>;

export interface Member {
  id: string;
  name: string;
  description: string;
  photoId: string | null;
  visible: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}
