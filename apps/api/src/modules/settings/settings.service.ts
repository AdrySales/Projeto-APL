import type { Prisma } from '@prisma/client';
import { PAGE_SCHEMAS, settingsSchema, type PageContentMap, type PageKey, type Settings } from '@apl/shared';
import { prisma } from '../../lib/prisma';
import { DEFAULT_PAGES, DEFAULT_SETTINGS } from '../../content/defaults';

/** Lê as configurações gerais (usa o padrão se ainda não foram salvas). */
export async function getSettings(): Promise<Settings> {
  const row = await prisma.siteSettings.findUnique({ where: { id: 'site' } });
  if (!row) return DEFAULT_SETTINGS;
  // Mescla com o padrão para tolerar campos novos adicionados ao schema
  const parsed = settingsSchema.safeParse({ ...DEFAULT_SETTINGS, ...(row.data as object) });
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

export async function saveSettings(input: unknown): Promise<Settings> {
  const data = settingsSchema.parse(input);
  await prisma.siteSettings.upsert({
    where: { id: 'site' },
    create: { id: 'site', data: data as Prisma.InputJsonValue },
    update: { data: data as Prisma.InputJsonValue },
  });
  return data;
}

/** Lê o conteúdo de uma aba (usa o padrão se ainda não foi salvo). */
export async function getPage<K extends PageKey>(key: K): Promise<PageContentMap[K]> {
  const row = await prisma.pageContent.findUnique({ where: { key } });
  if (!row) return DEFAULT_PAGES[key];
  const merged = deepMerge(DEFAULT_PAGES[key], row.data);
  const parsed = PAGE_SCHEMAS[key].safeParse(merged);
  return (parsed.success ? parsed.data : DEFAULT_PAGES[key]) as PageContentMap[K];
}

export async function savePage<K extends PageKey>(key: K, input: unknown): Promise<PageContentMap[K]> {
  const data = PAGE_SCHEMAS[key].parse(input) as PageContentMap[K];
  await prisma.pageContent.upsert({
    where: { key },
    create: { key, data: data as Prisma.InputJsonValue },
    update: { data: data as Prisma.InputJsonValue },
  });
  return data;
}

/** Mescla objetos recursivamente (arrays e valores do "override" prevalecem). */
function deepMerge(base: unknown, override: unknown): unknown {
  const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
  if (!isObj(base) || !isObj(override)) return override === undefined ? base : override;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override)) out[k] = deepMerge(base[k], v);
  return out;
}
