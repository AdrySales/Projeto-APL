import { z } from 'zod';
import { mediaRefSchema, optionalText, requiredText } from './common';

/** Marcos da linha do tempo (aba Histórico). Ordenados pelo campo "order". */
export const timelineEventSchema = z.object({
  year: requiredText(20), // texto livre: "2014", "Mai/2014"
  title: requiredText(160),
  description: optionalText(1500),
  imageId: mediaRefSchema,
});
export type TimelineEventInput = z.input<typeof timelineEventSchema>;

export interface TimelineEvent {
  id: string;
  year: string;
  title: string;
  description: string;
  imageId: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}
