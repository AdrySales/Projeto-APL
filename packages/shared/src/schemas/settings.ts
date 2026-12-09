import { z } from 'zod';
import { mediaRefSchema, optionalText, optionalUrl, requiredText } from './common';

/** Configurações gerais do site (registro único). */
export const settingsSchema = z.object({
  siteName: requiredText(120).default('Academia Palmarense de Letras'),
  shortName: requiredText(20).default('APLE'),
  tagline: optionalText(160).default('Palmares · Terra dos Poetas'),
  seoDescription: optionalText(300).default(
    'Academia Palmarense de Letras — Palmares, Pernambuco. Terra dos Poetas.',
  ),
  logoId: mediaRefSchema, // brasão/selo (sem imagem = brasão oficial em apps/site/public)
  motto: z.array(z.string().trim().min(1).max(40)).max(5).default(['Respeito', 'Amor', 'Harmonia']),
  email: optionalText(160),
  city: optionalText(160).default('Palmares — Pernambuco'),
  address: optionalText(300),
  instagramUrl: optionalUrl,
  instagramHandle: optionalText(80),
  facebookUrl: optionalUrl,
  facebookHandle: optionalText(80),
  youtubeUrl: optionalUrl,
  youtubeLabel: optionalText(80),
  blogUrl: optionalUrl,
  blogLabel: optionalText(80),
  footerAbout: optionalText(600),
  copyright: optionalText(200),
  footerRight: optionalText(200).default('Palmares · Pernambuco · Brasil'),
});
export type Settings = z.infer<typeof settingsSchema>;
export type SettingsInput = z.input<typeof settingsSchema>;
