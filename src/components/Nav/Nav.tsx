import { useState, useCallback, memo } from 'react';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { NAV_LINKS } from '@/data/navigation';
import './Nav.css';

const Nav = memo(function Nav() {
  const scrolled = useScrollPosition(60);
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollTo = useCallback((id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  return (
    <nav className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="nav__logo" onClick={scrollToTop} data-cursor>
        <span className="nav__logo-mark">A</span>
        <span className="nav__logo-name">Arya Sharma</span>
      </div>

      <ul className="nav__links">
        {NAV_LINKS.map((link) => (
          <li key={link.sectionId}>
            <button className="nav__link" onClick={() => scrollTo(link.sectionId)} data-cursor>
              {link.label}
            </button>
          </li>
        ))}
        <li>
          <button className="nav__cta" onClick={() => scrollTo('contact')} data-cursor>
            Let's Talk
          </button>
        </li>
      </ul>

      <button
        className={`nav__burger ${menuOpen ? 'open' : ''}`}
        onClick={toggleMenu}
        aria-label="Toggle menu"
        aria-expanded={menuOpen}
        data-cursor
      >
        <span />
        <span />
        <span />
      </button>

      <div className={`nav__mobile ${menuOpen ? 'open' : ''}`} role="dialog" aria-modal={menuOpen}>
        {NAV_LINKS.map((link) => (
          <button
            key={link.sectionId}
            className="nav__mobile-link"
            onClick={() => scrollTo(link.sectionId)}
            data-cursor
          >
            {link.label}
          </button>
        ))}
        <button
          className="nav__mobile-link nav__mobile-cta"
          onClick={() => scrollTo('contact')}
          data-cursor
        >
          Let's Talk →
        </button>
      </div>
    </nav>
  );
});

export default Nav;
