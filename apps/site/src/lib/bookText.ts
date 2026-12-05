/**
 * Texto dos livros (páginas de leitura, sinopse, "como adquirir") e biografias.
 * Usado no servidor (SSR) e no navegador (paginação do livro aberto).
 *
 * Formato:
 *   - linha em branco separa parágrafos;
 *   - quebra de linha simples é mantida (versos);
 *   - *texto* aparece em itálico (desligável para textos simples).
 */

/** Uma palavra do parágrafo, já em HTML seguro. `br` = começa numa linha nova (verso). */
export interface Token {
  html: string;
  br: boolean;
}

export interface Paragraph {
  /** Parágrafo com quebras de linha (poema, sumário): alinhado à esquerda, sem recuo. */
  verse: boolean;
  tokens: Token[];
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s: string) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]!);

/** Posições dos asteriscos que formam pares de itálico (*...*). */
function italicMarks(s: string): Set<number> {
  const idx: number[] = [];
  for (let i = 0; i < s.length; i++) if (s[i] === '*') idx.push(i);
  const set = new Set<number>();
  for (let i = 0; i + 1 < idx.length; i += 2) {
    if (idx[i + 1]! > idx[i]! + 1) {
      set.add(idx[i]!);
      set.add(idx[i + 1]!);
    }
  }
  return set;
}

/** Divide o texto em parágrafos de palavras (com itálico e quebras de linha). */
export function parseBookText(text: string, italics = true): Paragraph[] {
  return String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .split(/\n[ \t]*\n+/)
    .filter((block) => block.trim() !== '')
    .map((block) => {
      const source = block
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .join('\n');
      const marks = italics ? italicMarks(source) : new Set<number>();
      const tokens: Token[] = [];
      let em = false;
      let html = '';
      let open = false; // <em> aberto dentro da palavra atual
      let br = false;
      const flush = () => {
        if (open) html += '</em>';
        if (html) tokens.push({ html, br });
        html = '';
        open = false;
        br = false;
      };
      for (let i = 0; i < source.length; i++) {
        const c = source[i]!;
        if (marks.has(i)) {
          em = !em;
          continue;
        }
        if (c === '\n' || c === ' ' || c === '\t') {
          const lineBreak = c === '\n' || (br && !html);
          flush();
          if (lineBreak && tokens.length) br = true;
          continue;
        }
        if (em && !open) {
          html += '<em>';
          open = true;
        } else if (!em && open) {
          html += '</em>';
          open = false;
        }
        html += ESC[c] ?? c;
      }
      flush();
      return { verse: source.includes('\n'), tokens };
    })
    .filter((p) => p.tokens.length > 0);
}

/** HTML de uma sequência de palavras (versos com <br>). */
export const tokensHtml = (tokens: Token[]) =>
  tokens.map((t, i) => (i === 0 ? '' : t.br ? '<br>' : ' ') + t.html).join('');

/** Texto completo em HTML (<p> por parágrafo). Usado no SSR (sinopse, biografia...). */
export function bookTextHtml(text: string, italics = true): string {
  return parseBookText(text, italics)
    .map((p) => `<p${p.verse ? ' class="verse"' : ''}>${tokensHtml(p.tokens)}</p>`)
    .join('');
}
