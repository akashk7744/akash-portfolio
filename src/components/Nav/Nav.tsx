import { useState, useCallback, useEffect, useRef, memo, type ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FileText, Mail } from 'lucide-react';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { useScrollDirection } from '@/hooks/useScrollDirection';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useTheme } from '@/hooks/useTheme';
import ThemeToggle from '@/components/ThemeToggle';
import { RESUME, viewResume } from '@/components/ResumeViewer/open';
import { NAV_LINKS } from '@/data/navigation';
import { SOCIAL_LINKS } from '@/data/social';
import { CONTACT_LINKS } from '@/data/contact';
import { glide } from '@/utils/motion';
import './Nav.css';

// sections in the order they appear on the home page (scroll order)
const SECTION_IDS = ['hero', 'about', 'work', 'experience', 'process', 'contact'];

/* Header socials are derived from the existing social/contact data rather than a new
   list, so there's one place to edit a handle. Anything without a glyph is skipped.
   LinkedIn is set as a monogram in the UI font - lucide carries no brand marks.
   The resume leads the row: the same PDF the About section links to. */
const SOCIAL_GLYPHS: Record<string, ReactNode> = {
  LinkedIn: <span className="nav__social-monogram">in</span>,
  Email: <Mail size={15} strokeWidth={2} />,
  Resume: <FileText size={15} strokeWidth={2} />,
};

const RESUME_LINK = { label: 'Resume', href: RESUME };

const HEADER_SOCIALS = [
  RESUME_LINK,
  ...SOCIAL_LINKS,
  ...CONTACT_LINKS.filter((l) => l.label === 'Email'),
]
  .map(({ label, href }) => ({ label, href, glyph: SOCIAL_GLYPHS[label] }))
  .filter((link) => link.glyph);

/* External profiles and the PDF open in a new tab; mailto stays put. */
const opensNewTab = (href: string) => href.startsWith('http') || href.endsWith('.pdf');

/* Real hrefs so middle-click, open-in-new-tab and the status-bar preview work.
   A plain left click is still handled in-app, without a page load. */
const hrefFor = (link: (typeof NAV_LINKS)[number]) =>
  link.path ?? `/#${link.sectionId}`;

const isModifiedClick = (e: React.MouseEvent) =>
  e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

const Nav = memo(function Nav({ dark = false }: { dark?: boolean }) {
  const scrolled = useScrollPosition(60);
  const theme = useTheme();
  /* Dark mode puts the pill over an ink page, which is the same problem the
     dark-hero pages already solved - so it reuses that variant rather than
     growing a third set of glass values. */
  const onDarkSurface = dark || theme === 'dark';
  const hidden = useScrollDirection(80);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const onHome = location.pathname === '/';
  const activeSection = useActiveSection(SECTION_IDS, onHome);

  const handleNavClick = useCallback(
    (link: (typeof NAV_LINKS)[number]) => {
      setMenuOpen(false);

      if (link.path) {
        // already there: back to its top. ScrollManager places a new page.
        if (link.path === location.pathname) window.scrollTo({ top: 0, behavior: glide() });
        else navigate(link.path);
        return;
      }

      if (link.sectionId) {
        if (location.pathname !== '/') {
          /* ScrollManager reads this once Home has mounted, so no timer races
             the route change. */
          navigate('/', { state: { scrollTo: link.sectionId } });
        } else {
          document.getElementById(link.sectionId)?.scrollIntoView({ behavior: glide() });
        }
      }
    },
    [navigate, location.pathname],
  );

  const goHome = useCallback(() => {
    if (location.pathname !== '/') {
      navigate('/');
    } else {
      window.scrollTo({ top: 0, behavior: glide() });
    }
  }, [navigate, location.pathname]);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  /* The drawer covers the whole screen and says it is modal, so it behaves
     like one: the page behind holds still instead of scrolling under a
     finger that slides off a link, focus moves into it and stays there, and
     Escape or closing hands focus back to the button that opened it. */
  const burgerRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    const drawer = drawerRef.current;
    const burger = burgerRef.current;
    const raf = requestAnimationFrame(() =>
      drawer?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }),
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !drawer || !burger) return;
      /* The burger stays on top of the drawer as its close button, so it is
         part of the cycle. */
      const items = [burger, ...drawer.querySelectorAll<HTMLElement>('a')];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      root.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
      if (drawer?.contains(document.activeElement)) burger?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  /* The burger only exists up to 900px (Nav.css). Unfolding a foldable or
     rotating a tablet past that with the menu open used to leave the
     full-screen panel over the page with nothing on screen to close it, so
     crossing the breakpoint closes it. */
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 901px)');
    const close = (e: MediaQueryListEvent) => {
      if (e.matches) setMenuOpen(false);
    };
    mq.addEventListener('change', close);
    return () => mq.removeEventListener('change', close);
  }, []);

  const isActive = useCallback(
    (link: (typeof NAV_LINKS)[number]) => {
      // section tab highlights while its section is in view (home only)
      if (link.sectionId) return onHome && activeSection === link.sectionId;
      // Home tab is active at the top of the home page (hero / before any section)
      if (link.path === '/') return onHome && (activeSection === 'hero' || activeSection === '');
      // other routed tabs (e.g. Experience)
      return location.pathname === link.path;
    },
    [onHome, activeSection, location.pathname],
  );

  return (
    <>
      <nav
        className={`nav ${onDarkSurface ? 'nav--dark' : ''} ${scrolled ? 'nav--scrolled' : ''} ${
          hidden && !menuOpen ? 'nav--hidden' : ''
        } ${menuOpen ? 'nav--menu-open' : ''}`}
      >
        <a
          className="nav__logo"
          href="/"
          onClick={(e) => {
            if (isModifiedClick(e)) return;
            e.preventDefault();
            goHome();
          }}
          data-cursor
        >
          <span className="nav__logo-portrait">
            <img
              className="nav__logo-avatar"
              src="/avatar.webp"
              alt="Akash Khangare - home"
              loading="eager"
            />
            <span className="nav__logo-status" aria-hidden="true" />
            <span className="nav__sr-only">Open to full-time roles and freelance projects</span>
          </span>
        </a>

        <ul className="nav__links">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <a
                className={`nav__link ${isActive(link) ? 'nav__link--active' : ''}`}
                href={hrefFor(link)}
                aria-current={isActive(link) ? 'page' : undefined}
                onClick={(e) => {
                  if (isModifiedClick(e)) return;
                  e.preventDefault();
                  handleNavClick(link);
                }}
                data-cursor
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Socials, theme and the burger share one track. The socials drop out
            at the burger breakpoint but the theme control never does - it is
            the one thing here that should not need a menu opened to reach. */}
        <div className="nav__actions">
          <div className="nav__socials">
            {HEADER_SOCIALS.map(({ label, href, glyph }) => (
              <a
                key={label}
                className="nav__social"
                href={href}
                target={opensNewTab(href) ? '_blank' : undefined}
                rel={opensNewTab(href) ? 'noreferrer' : undefined}
                aria-label={label}
                onClick={href === RESUME ? viewResume : undefined}
                data-cursor
              >
                {glyph}
                {label === RESUME_LINK.label && (
                  <span className="nav__social-label" aria-hidden="true">
                    {label}
                  </span>
                )}
              </a>
            ))}
          </div>

          <ThemeToggle />

          <button
            ref={burgerRef}
            className={`nav__burger ${menuOpen ? 'open' : ''}`}
            onClick={toggleMenu}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-controls="nav-drawer"
            aria-expanded={menuOpen}
            data-cursor
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        {/* The moving highlight - see .nav__glint in Nav.css. */}
        <span className="nav__glint" aria-hidden="true" />
      </nav>

      {/* Kept outside <nav>: the bar's backdrop-filter makes it the containing
          block for fixed children, which would size this panel to the pill
          instead of the viewport and leave a strip of it showing past the edge. */}
      <div
        ref={drawerRef}
        id="nav-drawer"
        className={`nav__mobile ${menuOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal={menuOpen}
        aria-label="Menu"
      >
        {NAV_LINKS.map((link) => (
          <a
            key={link.label}
            className={`nav__mobile-link ${isActive(link) ? 'nav__mobile-link--active' : ''}`}
            href={hrefFor(link)}
            aria-current={isActive(link) ? 'page' : undefined}
            onClick={(e) => {
              if (isModifiedClick(e)) return;
              e.preventDefault();
              handleNavClick(link);
            }}
            data-cursor
          >
            {link.label}
          </a>
        ))}

        <div className="nav__mobile-socials">
          {HEADER_SOCIALS.map(({ label, href, glyph }) => (
            <a
              key={label}
              className="nav__social nav__social--mobile"
              href={href}
              target={opensNewTab(href) ? '_blank' : undefined}
              rel={opensNewTab(href) ? 'noreferrer' : undefined}
              aria-label={label}
              onClick={(e) => {
                if (href === RESUME) viewResume(e);
                setMenuOpen(false);
              }}
              data-cursor
            >
              {glyph}
            </a>
          ))}
        </div>
      </div>
    </>
  );
});

export default Nav;
