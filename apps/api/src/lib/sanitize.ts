import sanitizeHtml from 'sanitize-html';

/** Hosts de vídeo aceitos em <iframe> (vídeos incorporados nas notícias). */
const VIDEO_HOSTS = ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'];

/**
 * Sanitiza o HTML do editor (notícias e páginas do Acervo):
 * texto, listas, imagens, tabelas, vídeos do YouTube/Vimeo e alinhamento.
 */
export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'a', 'ul', 'ol', 'li',
      'blockquote', 'h2', 'h3', 'h4', 'img', 'figure', 'figcaption', 'hr',
      'table', 'thead', 'tbody', 'tr', 'th', 'td', 'iframe', 'sub', 'sup',
    ],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
      iframe: ['src', 'width', 'height', 'allowfullscreen', 'title'],
      td: ['colspan', 'rowspan'],
      th: ['colspan', 'rowspan'],
      '*': ['style'],
    },
    allowedStyles: {
      '*': { 'text-align': [/^(left|right|center|justify)$/] },
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: ['http', 'https'], iframe: ['https'] },
    allowedIframeHostnames: VIDEO_HOSTS,
    allowProtocolRelative: false,
    transformTags: {
      // Títulos de nível 1 viram h2 (o h1 é o título da página)
      h1: 'h2',
      div: 'p',
      a: (tagName, attribs) => {
        const external = /^https?:\/\//i.test(attribs.href ?? '');
        return {
          tagName,
          attribs: external ? { ...attribs, target: '_blank', rel: 'noopener noreferrer' } : attribs,
        };
      },
    },
  });
}
