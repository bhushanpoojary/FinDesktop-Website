import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/findesktop-logo.png';
import { assignHeadingIds } from '../headings';
import { DEMO_URL, DOC_PAGES, REPO_URL } from '../nav';
import { toggleTheme } from '../theme';
import CommandPalette from './CommandPalette';
import Icon from './Icon';
import Sidebar from './Sidebar';
import Toc from './Toc';
import './MainLayout.css';

const TOP_LINKS = [
  { to: '/getting-started', label: 'Docs' },
  { to: '/how-tos', label: 'How-Tos' },
  { to: '/api-reference', label: 'API' },
  { to: '/faq', label: 'FAQ' },
];

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

const MainLayout = ({ children }: { children: ReactNode }) => {
  const { pathname, hash, key } = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [headings, setHeadings] = useState<HTMLElement[]>([]);

  const isHome = pathname === '/';
  const pageIndex = DOC_PAGES.findIndex((page) => page.path === pathname);
  const previous = DOC_PAGES[pageIndex - 1];
  const next = pageIndex >= 0 ? DOC_PAGES[pageIndex + 1] : undefined;

  const collectHeadings = useCallback((article: HTMLElement | null) => {
    if (article) setHeadings(assignHeadingIds(article).filter((heading) => heading.tagName !== 'SUMMARY'));
  }, []);

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (!target) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const details = target.closest('details');
    if (details) details.open = true;
    target.scrollIntoView();
  }, [pathname, hash, key]);

  useEffect(() => {
    const page = DOC_PAGES.find((item) => item.path === pathname);
    document.title = page
      ? `${page.label} · FinDesktop`
      : 'FinDesktop - Open-Source Financial Desktop Framework | OpenFin Alternative';
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.matches('input, textarea, select');
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      if (isShortcut || (event.key === '/' && !typing)) {
        event.preventDefault();
        setIsMenuOpen(false);
        setIsSearchOpen(true);
      } else if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Docs content uses plain anchors; route internal ones without a full page reload.
  const onContentClick = (event: MouseEvent) => {
    const anchor = (event.target as HTMLElement).closest('a');
    const href = anchor?.getAttribute('href');
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    if (!event.defaultPrevented && !modified && !anchor?.target && href && DOC_PAGES.some((page) => page.path === href)) {
      event.preventDefault();
      navigate(href);
    }
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div className="layout">
      <a href="#content" className="skip-link">
        Skip to content
      </a>

      <header className="topbar">
        <div className="topbar__inner">
          <button
            type="button"
            className="icon-btn topbar__menu"
            aria-label="Toggle navigation menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <Icon name={isMenuOpen ? 'close' : 'menu'} />
          </button>

          <Link to="/" className="topbar__brand" onClick={closeMenu}>
            <img src={logo} alt="" width="32" height="32" />
            <span>FinDesktop</span>
          </Link>

          <nav className="topbar__nav" aria-label="Primary">
            {TOP_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to}>
                {link.label}
              </NavLink>
            ))}
            <a href={DEMO_URL} target="_blank" rel="noopener noreferrer">
              Live demo
            </a>
          </nav>

          <button type="button" className="topbar__search" onClick={() => setIsSearchOpen(true)}>
            <Icon name="search" size={16} />
            <span>Search docs</span>
            <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
          </button>

          <button type="button" className="icon-btn theme-toggle" onClick={toggleTheme} aria-label="Toggle colour theme">
            <Icon name="sun" className="theme-toggle__sun" />
            <Icon name="moon" className="theme-toggle__moon" />
          </button>

          <a className="btn btn--secondary topbar__github" href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </div>
      </header>

      {isMenuOpen && (
        <>
          <div className="drawer-overlay" onClick={closeMenu} />
          <div className="drawer">
            <Sidebar onNavigate={closeMenu} />
          </div>
        </>
      )}

      {isSearchOpen && <CommandPalette onClose={() => setIsSearchOpen(false)} />}

      <main id="content" tabIndex={-1} onClick={onContentClick}>
        {isHome ? (
          children
        ) : (
          <div className="docs-shell">
            <aside className="docs-shell__sidebar">
              <Sidebar />
            </aside>

            <div className="docs-shell__content">
              <article key={pathname} ref={collectHeadings}>
                {children}
              </article>

              <nav className="pager" aria-label="Pagination">
                {previous && (
                  <Link to={previous.path} className="pager__link">
                    <span>← Previous</span>
                    <strong>{previous.label}</strong>
                  </Link>
                )}
                {next && (
                  <Link to={next.path} className="pager__link pager__link--next">
                    <span>Next →</span>
                    <strong>{next.label}</strong>
                  </Link>
                )}
              </nav>
            </div>

            <aside className="docs-shell__toc">
              <Toc headings={headings} />
            </aside>
          </div>
        )}
      </main>

      <footer className="footer">
        <span>© {new Date().getFullYear()} FinDesktop. MIT License.</span>
        <nav aria-label="Footer">
          <Link to="/getting-started">Documentation</Link>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer">
            Report an issue
          </a>
        </nav>
      </footer>
    </div>
  );
};

export default MainLayout;
