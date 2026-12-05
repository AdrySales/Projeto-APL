import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useLogout, useMe } from '../hooks/useAuth';
import { Icon, type IconName } from '../components/ui/Icon';
import { useToast } from '../components/ui/Toast';
import { PUBLIC_SITE_URL } from '../lib/site';

interface NavItem {
  to: string;
  label: string;
  icon?: IconName;
  end?: boolean;
  children?: NavItem[];
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

const NAV: NavGroup[] = [
  { items: [{ to: '/', label: 'Painel', icon: 'dashboard', end: true }] },
  {
    title: 'Conteúdo',
    items: [
      { to: '/noticias', label: 'Notícias', icon: 'news' },
      { to: '/galeria', label: 'Galeria de Fotos', icon: 'camera' },
      { to: '/acervo', label: 'Acervo', icon: 'archive' },
      { to: '/livros', label: 'Livros', icon: 'bookOpen' },
      { to: '/midia', label: 'Biblioteca de mídia', icon: 'image' },
    ],
  },
  {
    title: 'Abas do site',
    items: [
      { to: '/paginas/inicio', label: 'Início', icon: 'home' },
      {
        to: '/academicos',
        label: 'Acadêmicos e Patronos',
        icon: 'book',
        children: [
          { to: '/academicos/cadeiras', label: 'Cadeiras' },
          { to: '/academicos/membros', label: 'Membros' },
          { to: '/paginas/academicos', label: 'Textos da página' },
        ],
      },
      {
        to: '/presidentes',
        label: 'Presidentes',
        icon: 'crown',
        children: [
          { to: '/presidentes', label: 'Galeria' },
          { to: '/paginas/presidentes', label: 'Textos da página' },
        ],
      },
      {
        to: '/diretorias',
        label: 'Diretoria',
        icon: 'briefcase',
        children: [
          { to: '/diretorias', label: 'Diretorias' },
          { to: '/paginas/diretoria', label: 'Textos da página' },
        ],
      },
      {
        to: '/insignias',
        label: 'Insígnias',
        icon: 'award',
        children: [
          { to: '/insignias', label: 'Insígnias' },
          { to: '/paginas/insignias', label: 'Textos da página' },
        ],
      },
      {
        to: '/historico',
        label: 'Histórico',
        icon: 'clock',
        children: [
          { to: '/historico/linha-do-tempo', label: 'Linha do tempo' },
          { to: '/paginas/historico', label: 'Textos da página' },
        ],
      },
      {
        to: '/paginas',
        label: 'Outras páginas (textos)',
        icon: 'layers',
        children: [
          { to: '/paginas/noticias', label: 'Notícias' },
          { to: '/paginas/galeria', label: 'Galeria de Fotos' },
          { to: '/paginas/acervo', label: 'Acervo' },
          { to: '/paginas/livros', label: 'Livros' },
        ],
      },
    ],
  },
  {
    title: 'Sistema',
    items: [
      { to: '/configuracoes', label: 'Configurações gerais', icon: 'settings' },
      { to: '/minha-conta', label: 'Minha conta', icon: 'user' },
    ],
  },
];

function isGroupActive(item: NavItem, pathname: string) {
  return item.children?.some((c) => pathname === c.to || pathname.startsWith(`${c.to}/`)) ?? false;
}

export function AdminLayout() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const me = useMe();
  const logout = useLogout();
  const toast = useToast();
  const navigate = useNavigate();

  // Fecha o menu (celular) ao trocar de página.
  useEffect(() => setMenuOpen(false), [pathname]);

  const doLogout = () =>
    logout.mutate(undefined, {
      onSettled: () => {
        toast.info('Você saiu do Configurador.');
        void navigate('/login', { replace: true });
      },
    });

  return (
    <div className={['shell', menuOpen && 'menu-open'].filter(Boolean).join(' ')}>
      <a href="#conteudo" className="skip">
        Pular para o conteúdo
      </a>

      <header className="topbar-mobile">
        <button type="button" className="topbar-mobile__btn" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="menu-lateral">
          <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
          <span>Menu</span>
        </button>
        <span className="topbar-mobile__title">Configurador · APLE</span>
      </header>

      <aside id="menu-lateral" className="sidebar" aria-label="Menu do Configurador">
        <div className="sidebar__brand">
          <Seal />
          <div>
            <div className="sidebar__name">Configurador</div>
            <div className="sidebar__sub">Academia Palmarense de Letras</div>
          </div>
        </div>

        <nav className="sidebar__nav">
          {NAV.map((group, gi) => (
            <div key={gi} className="nav-group">
              {group.title && <div className="nav-group__title">{group.title}</div>}
              <ul>
                {group.items.map((item) =>
                  item.children ? (
                    <li key={item.label} className={['nav-parent', isGroupActive(item, pathname) && 'is-active'].filter(Boolean).join(' ')}>
                      <span className="nav-parent__label">
                        {item.icon && <Icon name={item.icon} />}
                        {item.label}
                      </span>
                      <ul className="nav-sub">
                        {item.children.map((c) => (
                          <li key={c.to + c.label}>
                            <NavLink to={c.to} end={c.to.startsWith('/paginas/')} className="nav-link nav-link--sub">
                              {c.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ) : (
                    <li key={item.to}>
                      <NavLink to={item.to} end={item.end} className="nav-link">
                        {item.icon && <Icon name={item.icon} />}
                        {item.label}
                      </NavLink>
                    </li>
                  ),
                )}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar__foot">
          <a className="nav-link" href={PUBLIC_SITE_URL} target="_blank" rel="noopener noreferrer">
            <Icon name="globe" />
            Ver site <span className="sr-only">(abre em nova aba)</span>
          </a>
          <button type="button" className="nav-link nav-link--button" onClick={doLogout} disabled={logout.isPending}>
            <Icon name="logout" />
            Sair
          </button>
          {me.data && <div className="sidebar__user" title={me.data.email}>{me.data.email}</div>}
        </div>
      </aside>

      <div className="sidebar-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />

      <main id="conteudo" className="main" tabIndex={-1}>
        <div className="main__inner">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

/** Selo provisório (o brasão oficial é configurado em Configurações gerais). */
export function Seal({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className="seal">
      <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
      <path d="M20 40c4-2 8-3 12-3s8 1 12 3V22c-4-2-8-3-12-3s-8 1-12 3z" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M32 19v18" stroke="currentColor" strokeWidth="1.6" />
      <text x="32" y="52" textAnchor="middle" fontFamily="Cinzel, Georgia, serif" fontSize="7" fill="currentColor" letterSpacing="1">
        APLE
      </text>
    </svg>
  );
}
