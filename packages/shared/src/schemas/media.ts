import { z } from 'zod';

export const MEDIA_KINDS = ['image', 'audio', 'document'] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

/**
 * Arquivo da biblioteca de mídia.
 * - Imagem: cada upload gera dois .webp — grande (até 2000px) e miniatura (600px).
 * - Áudio (ex.: hino) e documento (PDF, Word...): guardados como enviados; width/height = 0 e thumbUrl = "".
 */
export interface Media {
  id: string;
  kind: MediaKind;
  mimeType: string;
  url: string; // ex.: /uploads/ckx123.webp
  thumbUrl: string; // ex.: /uploads/ckx123-sm.webp (vazio para áudio)
  originalName: string;
  width: number;
  height: number;
  size: number; // bytes
  alt: string; // descrição para acessibilidade (leitores de tela)
  caption: string; // legenda exibida abaixo da imagem
  createdAt: string;
  updatedAt: string;
}

export const mediaUpdateSchema = z.object({
  alt: z.string().trim().max(300).default(''),
  caption: z.string().trim().max(500).default(''),
});
export type MediaUpdateInput = z.infer<typeof mediaUpdateSchema>;

/** Onde uma imagem está sendo usada (impede exclusão acidental). */
export interface MediaUsage {
  entity: string; // ex.: "Notícia", "Presidente", "Página: Início"
  label: string; // ex.: título da notícia
}

export const MEDIA_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'] as const;
export const MEDIA_AUDIO_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/x-wav'] as const;
export const MEDIA_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.oasis.opendocument.text',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
] as const;
export const MEDIA_ACCEPTED_TYPES = [...MEDIA_IMAGE_TYPES, ...MEDIA_AUDIO_TYPES, ...MEDIA_DOCUMENT_TYPES] as const;
export const MEDIA_MAX_BYTES = 15 * 1024 * 1024; // 15 MB por imagem
export const MEDIA_AUDIO_MAX_BYTES = 40 * 1024 * 1024; // 40 MB por áudio
export const MEDIA_DOCUMENT_MAX_BYTES = 40 * 1024 * 1024; // 40 MB por documento
export const isAudioMime = (mime: string) => mime.startsWith('audio/');
export const isDocumentMime = (mime: string) => (MEDIA_DOCUMENT_TYPES as readonly string[]).includes(mime);

/** Extensão do arquivo para cada tipo de documento. */
export const DOCUMENT_EXTENSIONS: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.oasis.opendocument.text': 'odt',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
};

/** Rótulo curto do formato, para botões de download ("PDF", "Word"...). */
export function documentLabel(mime: string): string {
  const ext = DOCUMENT_EXTENSIONS[mime] ?? '';
  if (ext === 'pdf') return 'PDF';
  if (ext === 'doc' || ext === 'docx' || ext === 'odt') return 'Word';
  if (ext === 'xls' || ext === 'xlsx') return 'Excel';
  if (ext === 'ppt' || ext === 'pptx') return 'PowerPoint';
  return 'Arquivo';
}

/**
 * Convenção de expansão de mídia nas respostas PÚBLICAS da API:
 * todo campo com uma das chaves abaixo recebe um "irmão" com o objeto Media
 * (ou null). Ex.: { imageId: "abc" } → { imageId: "abc", image: Media | null }.
 * Arrays: { galleryIds: [...] } → { gallery: Media[] }.
 */
export const MEDIA_KEYS: Record<string, string> = {
  imageId: 'image',
  photoId: 'photo',
  coverId: 'cover',
  logoId: 'logo',
  patronPhotoId: 'patronPhoto',
  occupantPhotoId: 'occupantPhoto',
  audioId: 'audio',
};
export const MEDIA_ARRAY_KEYS: Record<string, string> = {
  galleryIds: 'gallery',
  photoIds: 'photos',
};

/** Utilitário de tipo: adiciona os campos de mídia expandidos. */
export type WithMedia<T> = T & {
  image?: Media | null;
  photo?: Media | null;
  cover?: Media | null;
  logo?: Media | null;
  patronPhoto?: Media | null;
  occupantPhoto?: Media | null;
  audio?: Media | null;
  gallery?: Media[];
  photos?: Media[];
};
