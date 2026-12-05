import {
  API,
  DOCUMENT_EXTENSIONS,
  MEDIA_AUDIO_MAX_BYTES,
  MEDIA_AUDIO_TYPES,
  MEDIA_DOCUMENT_MAX_BYTES,
  MEDIA_DOCUMENT_TYPES,
  MEDIA_IMAGE_TYPES,
  MEDIA_MAX_BYTES,
  isAudioMime,
  isDocumentMime,
  type Media,
  type MediaKind,
} from '@apl/shared';
import { ApiError, friendlyMessage, harvestMedia, notifyUnauthorized, toApiError } from './api';

/** Extensões dos documentos (o Windows às vezes não informa o tipo de .odt/.docx). */
const DOCUMENT_EXT_LIST = [...new Set(Object.values(DOCUMENT_EXTENSIONS))].map((e) => `.${e}`);

/** Tipos aceitos no seletor de arquivos, por tipo de mídia (undefined = todos). */
export function acceptAttr(kind?: MediaKind): string {
  if (kind === 'image') return MEDIA_IMAGE_TYPES.join(',');
  if (kind === 'audio') return MEDIA_AUDIO_TYPES.join(',');
  if (kind === 'document') return [...MEDIA_DOCUMENT_TYPES, ...DOCUMENT_EXT_LIST].join(',');
  return [...MEDIA_IMAGE_TYPES, ...MEDIA_AUDIO_TYPES, ...MEDIA_DOCUMENT_TYPES, ...DOCUMENT_EXT_LIST].join(',');
}

/** Tipo da mídia (respostas antigas sem "kind" são imagens). */
export function mediaKind(m: Pick<Media, 'kind' | 'mimeType'>): MediaKind {
  if (m.kind) return m.kind;
  if (m.mimeType && isDocumentMime(m.mimeType)) return 'document';
  return m.mimeType && isAudioMime(m.mimeType) ? 'audio' : 'image';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}

/**
 * Corrige o tipo de documentos que o navegador não reconheceu (tipo vazio ou genérico),
 * deduzindo-o pela extensão do nome do arquivo.
 */
export function normalizeFile(file: File): File {
  if (file.type && file.type !== 'application/octet-stream') return file;
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const mime = Object.keys(DOCUMENT_EXTENSIONS).find((m) => DOCUMENT_EXTENSIONS[m] === ext);
  return mime ? new File([file], file.name, { type: mime, lastModified: file.lastModified }) : file;
}

const FORMATS = {
  image: 'JPG, PNG, WEBP, GIF ou AVIF',
  audio: 'MP3, M4A, AAC, OGG ou WAV',
  document: 'PDF, Word (DOC, DOCX, ODT), Excel (XLS, XLSX) ou PowerPoint (PPT, PPTX)',
} as const;

/** Verificação no navegador antes do envio. Retorna a mensagem de erro, ou null se o arquivo é válido. */
export function validateFile(file: File, kind?: MediaKind): string | null {
  const isImage = (MEDIA_IMAGE_TYPES as readonly string[]).includes(file.type);
  const isAudio = (MEDIA_AUDIO_TYPES as readonly string[]).includes(file.type);
  const isDocument = isDocumentMime(file.type);
  if (kind === 'image' && !isImage) return `Formato não aceito. Envie ${FORMATS.image}.`;
  if (kind === 'audio' && !isAudio) return `Formato não aceito. Envie ${FORMATS.audio}.`;
  if (kind === 'document' && !isDocument) return `Formato não aceito. Envie ${FORMATS.document}.`;
  if (!isImage && !isAudio && !isDocument)
    return 'Formato não aceito. Envie imagens (JPG, PNG, WEBP, GIF, AVIF), áudios (MP3, M4A, OGG, WAV) ou documentos (PDF, Word, Excel, PowerPoint).';
  const max = isDocument ? MEDIA_DOCUMENT_MAX_BYTES : isAudio ? MEDIA_AUDIO_MAX_BYTES : MEDIA_MAX_BYTES;
  if (file.size > max) return `Arquivo grande demais (${formatBytes(file.size)}). O limite é ${formatBytes(max)}.`;
  return null;
}

/**
 * Envia arquivos para a biblioteca (multipart, campo "file") acompanhando o progresso.
 * Usa XMLHttpRequest porque fetch não informa o progresso de envio.
 */
export function uploadFiles(files: File[], onProgress?: (fraction: number) => void): Promise<Media[]> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    for (const f of files) form.append('file', f, f.name);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', API.admin.media);
    xhr.withCredentials = true;
    xhr.setRequestHeader('Accept', 'application/json');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total);
    };
    xhr.onerror = () => reject(new ApiError(0, friendlyMessage(0), 'NetworkError'));
    xhr.onload = () => {
      let data: unknown;
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : undefined;
      } catch {
        data = undefined;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        harvestMedia(data);
        resolve(Array.isArray(data) ? (data as Media[]) : data ? [data as Media] : []);
      } else {
        if (xhr.status === 401) notifyUnauthorized(API.admin.media);
        reject(toApiError(xhr.status, data));
      }
    };
    xhr.send(form);
  });
}
