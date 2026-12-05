import type { Media } from '@apl/shared';

/** Erro devolvido pela API (ou falha de rede, com status 0). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(status: number, message: string, code = 'Error', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** Erros de validação por campo (`{ campo: ["mensagem"] }`), quando houver. */
  get fieldErrors(): Record<string, string[]> | null {
    if (this.status !== 400 || !this.details || typeof this.details !== 'object' || Array.isArray(this.details)) {
      return null;
    }
    const out: Record<string, string[]> = {};
    for (const [key, value] of Object.entries(this.details as Record<string, unknown>)) {
      if (Array.isArray(value)) out[key] = value.map(String);
      else if (typeof value === 'string') out[key] = [value];
    }
    return Object.keys(out).length ? out : null;
  }
}

// ------------------------------------------------------------------ hooks globais

type Handler = () => void;
let unauthorizedHandler: Handler | null = null;
/** Definido em main.tsx: o que fazer quando a sessão expira (401). */
export function setUnauthorizedHandler(fn: Handler) {
  unauthorizedHandler = fn;
}

type MediaSink = (media: Media) => void;
let mediaSink: MediaSink | null = null;
/** Recebe todo objeto Media encontrado nas respostas (para pré-visualizações sem nova requisição). */
export function setMediaSink(fn: MediaSink) {
  mediaSink = fn;
}

function isMedia(value: unknown): value is Media {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === 'string' && typeof v.url === 'string' && typeof v.originalName === 'string' && 'size' in v;
}

/** Percorre a resposta e registra os objetos de mídia expandidos. */
export function harvestMedia(value: unknown, depth = 0): void {
  if (!mediaSink || depth > 12 || !value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const v of value) harvestMedia(v, depth + 1);
    return;
  }
  if (isMedia(value)) {
    mediaSink(value);
    return;
  }
  for (const v of Object.values(value as Record<string, unknown>)) harvestMedia(v, depth + 1);
}

// ------------------------------------------------------------------ requisições

const FRIENDLY: Record<number, string> = {
  0: 'Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.',
  401: 'Sua sessão expirou. Entre novamente.',
  403: 'Você não tem permissão para esta ação.',
  404: 'Item não encontrado.',
  409: 'Esta ação entra em conflito com outros dados.',
  413: 'O arquivo é grande demais.',
  415: 'Tipo de arquivo não aceito.',
  429: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  500: 'Erro no servidor. Tente novamente em instantes.',
};

export function friendlyMessage(status: number, fallback?: string): string {
  return fallback || FRIENDLY[status] || FRIENDLY[500]!;
}

/** Monta uma ApiError a partir do corpo de erro padrão `{ error, message, details }`. */
export function toApiError(status: number, body: unknown): ApiError {
  const b = (body && typeof body === 'object' ? body : {}) as { error?: string; message?: string; details?: unknown };
  const message = status >= 500 ? friendlyMessage(status) : friendlyMessage(status, b.message);
  return new ApiError(status, message, b.error ?? 'Error', b.details);
}

/** Rotas em que 401 é uma resposta esperada (não redireciona). */
const NO_REDIRECT = ['/api/auth/login', '/api/auth/me', '/api/auth/password', '/api/auth/email'];

export function notifyUnauthorized(path: string) {
  if (!NO_REDIRECT.some((p) => path.startsWith(p))) unauthorizedHandler?.();
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
}

export function withQuery(path: string, query?: RequestOptions['query']): string {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal } = opts;
  let res: Response;
  try {
    res = await fetch(withQuery(path, query), {
      method,
      credentials: 'include',
      signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new ApiError(0, friendlyMessage(0), 'NetworkError');
  }

  const text = res.status === 204 ? '' : await res.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = undefined;
    }
  }

  if (!res.ok) {
    if (res.status === 401) notifyUnauthorized(path);
    throw toApiError(res.status, data);
  }
  harvestMedia(data);
  return data as T;
}

export const api = {
  get: <T>(path: string, query?: RequestOptions['query'], signal?: AbortSignal) =>
    request<T>(path, { query, signal }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  del: <T = void>(path: string, query?: RequestOptions['query']) => request<T>(path, { method: 'DELETE', query }),
};

/** Mensagem amigável para qualquer erro capturado. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return 'Ocorreu um erro inesperado.';
}
