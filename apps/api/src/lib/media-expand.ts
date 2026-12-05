import type { Media as MediaRow } from '@prisma/client';
import { MEDIA_ARRAY_KEYS, MEDIA_KEYS, type Media } from '@apl/shared';
import { prisma } from './prisma';

/** Converte a linha do banco no objeto público Media. */
export function toMediaDto(m: MediaRow): Media {
  return {
    id: m.id,
    kind: m.kind === 'audio' || m.kind === 'document' ? m.kind : 'image',
    mimeType: m.mimeType,
    url: `/uploads/${m.fileName}`,
    thumbUrl: m.thumbName ? `/uploads/${m.thumbName}` : '',
    originalName: m.originalName,
    width: m.width,
    height: m.height,
    size: m.size,
    alt: m.alt,
    caption: m.caption,
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  };
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && !(v instanceof Date);

/** Percorre a estrutura e coleta todos os ids de mídia referenciados. */
function collectIds(value: unknown, ids: Set<string>) {
  if (Array.isArray(value)) return value.forEach((v) => collectIds(v, ids));
  if (!isPlainObject(value)) return;
  for (const [key, v] of Object.entries(value)) {
    if (key in MEDIA_KEYS && typeof v === 'string' && v) ids.add(v);
    else if (key in MEDIA_ARRAY_KEYS && Array.isArray(v)) v.forEach((id) => typeof id === 'string' && ids.add(id));
    else collectIds(v, ids);
  }
}

/** Cria uma cópia com os campos irmãos de mídia preenchidos (ver docs/API.md). */
function attach(value: unknown, map: Map<string, Media>): unknown {
  if (Array.isArray(value)) return value.map((v) => attach(v, map));
  if (value instanceof Date) return value.toISOString();
  if (!isPlainObject(value)) return value;
  const out: Record<string, unknown> = {};
  for (const [key, v] of Object.entries(value)) {
    out[key] = attach(v, map);
    if (key in MEDIA_KEYS) {
      out[MEDIA_KEYS[key]!] = typeof v === 'string' ? (map.get(v) ?? null) : null;
    } else if (key in MEDIA_ARRAY_KEYS) {
      out[MEDIA_ARRAY_KEYS[key]!] = Array.isArray(v)
        ? v.map((id) => map.get(id as string)).filter((m): m is Media => Boolean(m))
        : [];
    }
  }
  return out;
}

/**
 * Expande as referências de mídia de qualquer resposta (objeto, lista ou JSON aninhado)
 * com uma única consulta ao banco.
 */
export async function expandMedia<T>(value: T): Promise<T> {
  const ids = new Set<string>();
  collectIds(value, ids);
  const rows = ids.size ? await prisma.media.findMany({ where: { id: { in: [...ids] } } }) : [];
  const map = new Map(rows.map((r) => [r.id, toMediaDto(r)]));
  return attach(value, map) as T;
}
