import type { z } from 'zod';

/**
 * Gera valores "vazios" a partir de um schema Zod (respeitando os .default()).
 * Usado para que os formulários de páginas sempre tenham todos os campos,
 * mesmo quando o conteúdo salvo ainda não existe ou está incompleto.
 */
export function schemaDefaults(schema: z.ZodType): unknown {
  const def = (schema as unknown as { def: Record<string, unknown> & { type: string } }).def;
  switch (def.type) {
    case 'default':
    case 'prefault': {
      const v = def.defaultValue;
      return typeof v === 'function' ? (v as () => unknown)() : structuredClone(v);
    }
    case 'object': {
      const shape = (schema as unknown as { shape: Record<string, z.ZodType> }).shape;
      const out: Record<string, unknown> = {};
      for (const [k, s] of Object.entries(shape)) out[k] = schemaDefaults(s);
      return out;
    }
    case 'optional':
    case 'nullable':
      return null;
    case 'string':
      return '';
    case 'number':
      return 0;
    case 'boolean':
      return false;
    case 'array':
      return [];
    case 'pipe':
      return schemaDefaults(def.in as z.ZodType);
    case 'enum': {
      const entries = def.entries as Record<string, string>;
      return Object.values(entries)[0];
    }
    default:
      return undefined;
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

/** Mescla os dados salvos sobre os valores padrão (recursivo em objetos; arrays são substituídos). */
export function deepMerge<T>(base: T, data: unknown): T {
  if (data === undefined || data === null) return base;
  if (!isPlainObject(base) || !isPlainObject(data)) {
    return (isPlainObject(base) ? base : data) as T;
  }
  const out: Record<string, unknown> = { ...data };
  for (const [k, v] of Object.entries(base)) {
    out[k] = k in data ? deepMerge(v, data[k]) : v;
  }
  return out as T;
}
