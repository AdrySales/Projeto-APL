/**
 * Comportamentos globais do site (todas as páginas):
 * acessibilidade, menu móvel, cabeçalho, botão "topo", revelação ao rolar,
 * contadores e a cortina de transição entre páginas.
 */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* ---------------- Acessibilidade (persistida no navegador) ---------------- */
const FS_KEY = 'apl-fs';
const HC_KEY = 'apl-hc';

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* modo privado: ignora */
  }
}

let fs = Number(root.classList.contains('fs-2') ? 2 : root.classList.contains('fs-1') ? 1 : 0);
document.querySelectorAll<HTMLButtonElement>('[data-fs]').forEach((b) =>
  b.addEventListener('click', () => {
    const v = Number(b.dataset.fs);
    fs = v === 0 ? 0 : Math.max(0, Math.min(2, fs + v));
    root.classList.remove('fs-1', 'fs-2');
    if (fs) root.classList.add(`fs-${fs}`);
    store(FS_KEY, fs ? String(fs) : null);
  }),
);

const hcBtn = document.getElementById('hcBtn');
if (hcBtn) {
  hcBtn.setAttribute('aria-pressed', String(document.body.classList.contains('hc')));
  hcBtn.addEventListener('click', () => {
    const on = document.body.classList.toggle('hc');
    hcBtn.setAttribute('aria-pressed', String(on));
    store(HC_KEY, on ? '1' : null);
  });
}

/* ---------------- Menu móvel, cabeçalho e topo ---------------- */
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('mainNav');
menuBtn?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  menuBtn.setAttribute('aria-expanded', String(open));
});

const header = document.getElementById('header');
const toTop = document.getElementById('toTop');
const onScroll = () => {
  header?.classList.toggle('scrolled', scrollY > 10);
  toTop?.classList.toggle('show', scrollY > 600);
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

/* ---------------- Revelação ao rolar ---------------- */
const reveals = document.querySelectorAll('.reveal');
if (reduce || !('IntersectionObserver' in window)) {
  reveals.forEach((r) => r.classList.add('in'));
} else {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      }),
    { threshold: 0.12 },
  );
  reveals.forEach((r) => io.observe(r));
}

/* ---------------- Contadores ---------------- */
if (!reduce) {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count);
    if (!Number.isFinite(end)) return;
    const start = end > 1000 ? end - 60 : 0;
    const t0 = performance.now();
    const dur = 1600;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(start + (end - start) * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ---------------- Documentos no conteúdo (PDF, Word...) abrem em nova aba ---------------- */
document.querySelectorAll<HTMLAnchorElement>('.prose a[href*="/uploads/"]').forEach((a) => {
  if (/\.(pdf|docx?|odt|xlsx?|pptx?)$/i.test(a.pathname)) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
});

/* ---------------- Cortina entre páginas ---------------- */
// Ao chegar, o CSS (html.curtain-in) já descobre a página; aqui só limpamos a classe.
const curtain = document.getElementById('curtain');
const CURTAIN_KEY = 'apl-curtain';

curtain?.addEventListener('animationend', (e) => {
  if (e.animationName === 'curtainUncover') root.classList.remove('curtain-in');
});

// Voltar/avançar com cache do navegador: garante que a cortina não fique fechada
addEventListener('pageshow', (e) => {
  if (e.persisted) {
    curtain?.classList.remove('cover');
    root.classList.remove('curtain-in');
  }
});

document.addEventListener('click', (e) => {
  if (reduce || !curtain || e.defaultPrevented || e.button !== 0) return;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
  if (!a || a.target || a.hasAttribute('download') || a.dataset.noCurtain !== undefined) return;

  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith('/uploads/')) return;
  // Mesma página (âncora): deixa o navegador rolar
  if (url.pathname === location.pathname && url.search === location.search) return;

  e.preventDefault();
  nav?.classList.remove('open');
  menuBtn?.setAttribute('aria-expanded', 'false');
  try {
    sessionStorage.setItem(CURTAIN_KEY, '1');
  } catch {
    /* ignora */
  }
  curtain.classList.add('cover');
  setTimeout(() => location.assign(url.href), 360);
});
