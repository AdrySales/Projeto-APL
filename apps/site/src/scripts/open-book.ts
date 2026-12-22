/**
 * Livro aberto (Antologias da Academia).
 *
 * - Monta as folhas no navegador: capa, folha de rosto, páginas de texto, sinopse e "Como adquirir".
 * - Textos longos são divididos em várias folhas medindo a altura real (nada transborda).
 * - Virada de página realista com StPageFlip (page-flip, MIT): arrastar/clicar nos cantos,
 *   botões, setas do teclado. Com "reduzir movimento": troca simples com esmaecimento.
 * - Em telas estreitas (< 760px) mostra uma página por vez.
 * - Outros livros podem ser abertos sem recarregar: evento "openbook:open" { slug }.
 */
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';
import { esc, parseBookText, tokensHtml, type Paragraph, type Token } from '../lib/bookText';
import type { ReaderBook } from '../lib/books';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RATIO = 1.42; // altura / largura da página

type Kind = 'cover' | 'title' | 'text' | 'blank' | 'end';

interface Leaf {
  kind: Kind;
  body: string;
  /** Título da seção (cabeço da página direita). */
  section: string;
  /** Primeira folha da seção (para retomar a leitura depois de redimensionar). */
  sectionId: number;
}

interface Viewer {
  current(): number;
  go(i: number): void;
  next(): void;
  prev(): void;
  destroy(): void;
}

interface Dims {
  w: number;
  h: number;
  fs: number;
  portrait: boolean;
}

/* ------------------------------------------------------------ Páginas fixas */

const FLEURON = '<span class="ob-orn" aria-hidden="true">❦</span>';

function coverHtml(b: ReaderBook): string {
  if (b.cover) {
    return `<figure class="ob-plate"><img src="${esc(b.cover.url)}" alt="${esc(b.cover.alt || `Capa do livro ${b.title}`)}" width="${b.cover.width || ''}" height="${b.cover.height || ''}" draggable="false" decoding="async"></figure>`;
  }
  return `<div class="ob-leather"><span class="ob-leather-t">${esc(b.title)}</span><span class="ob-leather-a">${esc(b.author)}</span></div>`;
}

function titleHtml(b: ReaderBook): string {
  const meta = [b.publisher, b.year].filter((s) => s.trim()).map(esc).join(' · ');
  return `<div class="ob-tp">
    <div class="ob-tp-author">${esc(b.author)}</div>
    <div class="ob-tp-main">
      <h3 class="ob-tp-title"${b.title.length > 38 ? ' data-long' : ''}>${esc(b.title)}</h3>
      ${b.subtitle ? `<p class="ob-tp-sub">${esc(b.subtitle)}</p>` : ''}
      ${FLEURON}
      ${b.chairNumber ? `<p class="ob-tp-chair">Cadeira nº ${b.chairNumber}</p>` : ''}
    </div>
    <div class="ob-tp-foot">${meta || 'Academia Palmarense de Letras'}</div>
  </div>`;
}

const blankHtml = () => `<div class="ob-blank">${FLEURON}</div>`;

function endHtml(b: ReaderBook, bookHref: string): string {
  return `<div class="ob-end">
    ${FLEURON}
    <p class="ob-end-t">Antologias da Academia</p>
    <p class="ob-end-s">Academia Palmarense de Letras</p>
    ${bookHref ? `<a class="ob-link" href="${esc(bookHref)}">Página do livro →</a>` : ''}
  </div>`;
}

/* ----------------------------------------------------------- Paginação */

interface Section {
  title: string;
  paras: Paragraph[];
  /** Bloco final indivisível (botões de compra). */
  extra?: string;
}

/** Divide uma seção em folhas medindo a altura real do texto. */
function paginateSection(sec: Section, body: HTMLElement): string[] {
  const pages: string[] = [];
  const fits = () => body.scrollHeight <= body.clientHeight + 1;
  const hasText = () => body.querySelector('p, .ob-extra') !== null;
  const push = () => {
    pages.push(body.innerHTML);
    body.innerHTML = '';
  };

  body.innerHTML = sec.title ? `<h3 class="ob-h">${esc(sec.title)}</h3>` : '';

  const queue: { p: Paragraph; tokens: Token[]; cont: boolean }[] = sec.paras.map((p) => ({ p, tokens: p.tokens, cont: false }));
  let firstProse = true;
  let guard = 0;
  while (queue.length && guard++ < 5000) {
    const item = queue[0]!;
    const el = document.createElement('p');
    if (item.p.verse) el.className = 'verse';
    if (item.cont) el.classList.add('cont');
    else if (firstProse && !item.p.verse && item.tokens.length >= 30 && body.querySelector('.ob-h')) el.classList.add('first');
    el.innerHTML = tokensHtml(item.tokens);
    body.appendChild(el);
    if (fits()) {
      if (!item.p.verse) firstProse = false;
      queue.shift();
      continue;
    }
    // Não coube inteiro: procura quantas palavras cabem nesta folha
    const n = item.tokens.length;
    let lo = 1;
    let hi = n - 1;
    let best = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      el.innerHTML = tokensHtml(item.tokens.slice(0, mid));
      if (fits()) {
        best = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    // Versos: corta no fim de um verso, quando possível
    if (item.p.verse && best > 0) {
      let j = best;
      while (j > 0 && !item.tokens[j]?.br) j--;
      if (j > 0) best = j;
    }
    el.remove();
    const others = hasText();
    if (others && (best === 0 || (!item.p.verse && best < 6))) {
      // Pouco espaço: leva o parágrafo inteiro para a próxima folha
      push();
      continue;
    }
    best = Math.max(1, best); // folha vazia: pelo menos uma palavra (evita laço infinito)
    el.innerHTML = tokensHtml(item.tokens.slice(0, best));
    el.classList.add('split');
    body.appendChild(el);
    if (!item.p.verse) firstProse = false;
    push();
    const rest = item.tokens.slice(best);
    if (rest.length) {
      rest[0] = { ...rest[0]!, br: false };
      queue[0] = { p: item.p, tokens: rest, cont: true };
    } else queue.shift();
  }
  if (sec.extra) {
    const box = document.createElement('div');
    box.className = 'ob-extra';
    box.innerHTML = sec.extra;
    body.appendChild(box);
    if (!fits() && body.children.length > 1) {
      box.remove();
      push();
      body.appendChild(box);
    }
  }
  if (body.innerHTML.trim()) push();
  return pages;
}

function buildLeaves(b: ReaderBook, body: HTMLElement, landscape: boolean, bookHref: string): Leaf[] {
  const leaves: Leaf[] = [
    { kind: 'cover', body: coverHtml(b), section: '', sectionId: 0 },
    { kind: 'title', body: titleHtml(b), section: '', sectionId: 1 },
  ];
  let sid = 2;
  const add = (sec: Section) => {
    const id = sid++;
    for (const html of paginateSection(sec, body)) leaves.push({ kind: 'text', body: html, section: sec.title, sectionId: id });
  };

  for (const p of b.pages) {
    const paras = parseBookText(p.text);
    if (!p.title.trim() && paras.length === 0) continue;
    add({ title: p.title.trim(), paras });
  }

  // Última abertura: sinopse à esquerda, "Como adquirir" à direita
  const hasBuy = b.orderInfo.trim() !== '' || b.buyUrl.trim() !== '';
  if (b.synopsis.trim()) {
    if (landscape && leaves.length % 2 === 1) leaves.push({ kind: 'blank', body: blankHtml(), section: '', sectionId: sid++ });
    add({ title: 'Sobre o livro', paras: parseBookText(b.synopsis) });
  }
  if (hasBuy) {
    const buttons = [
      b.buyUrl ? `<a class="ob-buy" href="${esc(b.buyUrl)}" target="_blank" rel="noopener">Adquirir o livro ↗</a>` : '',
      bookHref ? `<a class="ob-link" href="${esc(bookHref)}">Página do livro →</a>` : '',
    ].join('');
    add({ title: 'Como adquirir', paras: parseBookText(b.orderInfo), extra: buttons || undefined });
  }
  if (!landscape) {
    if (!hasBuy) leaves.push({ kind: 'end', body: endHtml(b, bookHref), section: '', sectionId: sid++ });
  } else if (leaves.length % 2 === 1) {
    leaves.push({ kind: 'end', body: endHtml(b, hasBuy ? '' : bookHref), section: '', sectionId: sid++ });
  }
  return leaves;
}

/** Elemento DOM de uma folha (cabeço, corpo, fólio). */
function leafElement(leaf: Leaf, i: number, b: ReaderBook, portrait: boolean): HTMLElement {
  const side = portrait ? 'ob-s' : i % 2 === 0 ? 'ob-l' : 'ob-r';
  const el = document.createElement('div');
  el.className = `ob-page ${side} ob-${leaf.kind}`;
  el.dataset.density = 'soft';
  const text = leaf.kind === 'text';
  // Abertura de seção (com título) não leva cabeço, como nos livros impressos
  const opener = leaf.body.startsWith('<h3 class="ob-h"');
  const run = text && !opener ? (side === 'ob-l' ? b.title : leaf.section || b.title) : '';
  el.innerHTML = `<div class="ob-pg">
    <div class="ob-run">${esc(run)}</div>
    <div class="ob-body">${leaf.body}</div>
    <div class="ob-folio">${text ? i + 1 : ''}</div>
  </div>`;
  return el;
}

/* ------------------------------------------------------------- Visualizadores */

function flipViewer(stage: HTMLElement, pages: HTMLElement[], d: Dims, start: number, onChange: (i: number) => void): Viewer {
  const host = document.createElement('div');
  host.className = 'ob-flip';
  stage.appendChild(host);
  const pf = new PageFlip(host, {
    width: d.w,
    height: d.h,
    size: 'fixed',
    showCover: false,
    usePortrait: d.portrait,
    autoSize: true,
    drawShadow: true,
    maxShadowOpacity: 0.42,
    flippingTime: 850,
    startPage: start,
    showPageCorners: true,
    mobileScrollSupport: true,
    swipeDistance: 24,
  });
  pf.loadFromHTML(pages);
  pf.on('flip', (e) => onChange(Number(e.data)));
  return {
    current: () => pf.getCurrentPageIndex(),
    go: (i) => pf.flip(i),
    next: () => pf.flipNext(),
    prev: () => pf.flipPrev(),
    destroy: () => {
      pf.destroy();
      host.remove();
    },
  };
}

/** Sem animação 3D (prefers-reduced-motion): mostra a abertura atual e esmaece na troca. */
function fadeViewer(stage: HTMLElement, pages: HTMLElement[], d: Dims, start: number, onChange: (i: number) => void): Viewer {
  const host = document.createElement('div');
  host.className = 'ob-fade';
  stage.appendChild(host);
  const step = d.portrait ? 1 : 2;
  const align = (i: number) => Math.max(0, Math.min(pages.length - 1, i - (i % step)));
  let cur = align(start);
  const show = (i: number, animate: boolean) => {
    cur = align(i);
    host.replaceChildren(...pages.slice(cur, cur + step));
    if (animate) host.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    onChange(cur);
  };
  show(cur, false);
  return {
    current: () => cur,
    go: (i) => show(i, true),
    next: () => cur + step < pages.length && show(cur + step, true),
    prev: () => cur > 0 && show(cur - step, true),
    destroy: () => host.remove(),
  };
}

/* ------------------------------------------------------------- Componente */

class OpenBook {
  private root: HTMLElement;
  private stage: HTMLElement;
  private book: ReaderBook;
  private viewer: Viewer | null = null;
  private leaves: Leaf[] = [];
  private dims: Dims | null = null;
  private measure: HTMLElement;
  private cache = new Map<string, Promise<ReaderBook>>();
  private visible = false;
  private loading = 0;

  constructor(root: HTMLElement, book: ReaderBook) {
    this.root = root;
    this.book = book;
    this.stage = root.querySelector<HTMLElement>('[data-ob-stage]')!;
    this.cache.set(book.slug, Promise.resolve(book));

    // Folha invisível usada só para medir o texto
    this.measure = document.createElement('div');
    this.measure.className = 'ob-measure';
    this.measure.setAttribute('aria-hidden', 'true');
    root.appendChild(this.measure);

    root.querySelector('[data-ob-prev]')?.addEventListener('click', () => this.viewer?.prev());
    root.querySelector('[data-ob-next]')?.addEventListener('click', () => this.viewer?.next());

    new IntersectionObserver(([en]) => (this.visible = Boolean(en && en.intersectionRatio > 0.35)), {
      threshold: [0, 0.35, 0.7],
    }).observe(this.stage);
    document.addEventListener('keydown', (e) => {
      if (!this.visible || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight') this.viewer?.next();
      else if (e.key === 'ArrowLeft') this.viewer?.prev();
      else return;
      e.preventDefault();
    });

    let timer = 0;
    const relayout = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => this.render(false), 180);
    };
    new ResizeObserver(relayout).observe(root);
    // Botões A+ / A− mudam o tamanho da letra (classe no <html>)
    new MutationObserver(relayout).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    root.addEventListener('openbook:open', (e) => {
      const slug = (e as CustomEvent<{ slug: string }>).detail?.slug;
      if (slug) void this.open(slug);
    });
  }

  private computeDims(): Dims {
    const avail = this.root.clientWidth;
    const portrait = avail < 700 || innerWidth < 760;
    const large = this.root.dataset.size === 'reader';
    let w = portrait ? Math.min(avail - 12, 460) : Math.min(large ? 500 : 430, Math.floor((avail - 48) / 2));
    let h = Math.round(w * RATIO);
    const maxH = Math.max(420, innerHeight - (large ? 150 : 170));
    if (h > maxH) {
      h = maxH;
      w = Math.round(h / RATIO);
    }
    const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 18 || 1;
    const fs = Math.round(Math.min(17.5, Math.max(13.5, w / 26)) * scale * 10) / 10;
    return { w, h, fs, portrait };
  }

  /** (Re)monta as folhas. `force`: mesmo tamanho, mas outro livro. */
  render(force: boolean, start = 0) {
    const d = this.computeDims();
    const same = this.dims && d.w === this.dims.w && d.h === this.dims.h && d.fs === this.dims.fs && d.portrait === this.dims.portrait;
    if (same && !force) return;

    // Mantém a leitura na mesma seção ao redimensionar
    if (!force && this.viewer) {
      const sid = this.leaves[this.viewer.current()]?.sectionId ?? 0;
      start = sid;
    }
    this.dims = d;
    const r = this.root.style;
    r.setProperty('--ob-w', `${d.w}px`);
    r.setProperty('--ob-h', `${d.h}px`);
    r.setProperty('--ob-fs', `${d.fs}px`);
    this.root.classList.toggle('is-portrait', d.portrait);

    // Mede com uma folha de texto idêntica às reais
    this.measure.innerHTML = '';
    const probe = leafElement({ kind: 'text', body: '', section: 'x', sectionId: 0 }, 2, this.book, d.portrait);
    this.measure.appendChild(probe);
    const body = probe.querySelector<HTMLElement>('.ob-body')!;
    const bookHref = this.root.dataset.bookLink === 'true' ? `/antologias/${this.book.slug}` : '';
    const prevLeaves = this.leaves;
    this.leaves = buildLeaves(this.book, body, !d.portrait, bookHref);
    this.measure.innerHTML = '';

    let startPage = 0;
    if (!force && start > 0) {
      const idx = this.leaves.findIndex((l) => l.sectionId === start);
      startPage = idx >= 0 ? idx : 0;
    } else startPage = Math.min(start, this.leaves.length - 1);
    if (!d.portrait) startPage -= startPage % 2;
    void prevLeaves;

    const pages = this.leaves.map((l, i) => leafElement(l, i, this.book, d.portrait));
    this.viewer?.destroy();
    this.stage.querySelector('.ob-static')?.remove();
    const make = reduce ? fadeViewer : flipViewer;
    this.viewer = make(this.stage, pages, d, startPage, (i) => this.update(i));
    this.update(startPage);
    this.root.classList.add('is-ready');
  }

  private update(i: number) {
    const n = this.leaves.length;
    const portrait = this.dims?.portrait ?? false;
    const count = this.root.querySelector('[data-ob-count]');
    if (count) {
      count.textContent = portrait || i + 1 >= n ? `Página ${i + 1} de ${n}` : `Páginas ${i + 1}–${i + 2} de ${n}`;
    }
    const prev = this.root.querySelector<HTMLButtonElement>('[data-ob-prev]');
    const next = this.root.querySelector<HTMLButtonElement>('[data-ob-next]');
    if (prev) prev.disabled = i <= 0;
    if (next) next.disabled = i + (portrait ? 1 : 2) >= n;
    // Espessura das bordas de papel: cresce à esquerda conforme a leitura avança
    const k = n > 1 ? i / (n - 1) : 0;
    this.stage.style.setProperty('--ob-left', `${(2 + k * 9).toFixed(1)}px`);
    this.stage.style.setProperty('--ob-right', `${(2 + (1 - k) * 9).toFixed(1)}px`);
  }

  private fetchBook(slug: string): Promise<ReaderBook> {
    let p = this.cache.get(slug);
    if (!p) {
      p = fetch(`/antologias/${encodeURIComponent(slug)}.json`, { headers: { accept: 'application/json' } }).then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<ReaderBook>;
      });
      p.catch(() => this.cache.delete(slug));
      this.cache.set(slug, p);
    }
    return p;
  }

  async open(slug: string) {
    if (slug === this.book.slug) return;
    const ticket = ++this.loading;
    this.root.classList.add('is-loading');
    try {
      const [book] = await Promise.all([
        this.fetchBook(slug),
        reduce ? null : this.stage.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.985)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished,
      ]);
      if (ticket !== this.loading) return;
      this.book = book;
      this.render(true, 0);
      this.root.dispatchEvent(new CustomEvent('openbook:change', { detail: book, bubbles: true }));
    } catch {
      // Sem conexão: vai para a página do livro
      location.assign(`/antologias/${encodeURIComponent(slug)}`);
      return;
    } finally {
      if (ticket === this.loading) this.root.classList.remove('is-loading');
    }
    this.stage.getAnimations().forEach((a) => a.cancel());
    this.stage.animate([{ opacity: 0, transform: 'translateY(10px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: reduce ? 200 : 420, easing: 'ease-out' });
  }
}

async function init() {
  const roots = document.querySelectorAll<HTMLElement>('[data-open-book]');
  if (!roots.length) return;
  try {
    await document.fonts.ready;
  } catch {
    /* ignora */
  }
  roots.forEach((root) => {
    const data = root.querySelector('script[data-ob-data]')?.textContent;
    if (!data) return;
    const book = new OpenBook(root, JSON.parse(data) as ReaderBook);
    book.render(true, 0);
  });
}

void init();
