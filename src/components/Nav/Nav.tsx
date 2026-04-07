import { useState, useCallback, memo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { NAV_LINKS } from '@/data/navigation';
import './Nav.css';

const Nav = memo(function Nav({ dark = false }: { dark?: boolean }) {
  const scrolled = useScrollPosition(60);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = useCallback(
    (link: (typeof NAV_LINKS)[number]) => {
      setMenuOpen(false);

      if (link.path) {
        navigate(link.path);
        window.scrollTo({ top: 0 });
        return;
      }

      if (link.sectionId) {
        if (location.pathname !== '/') {
          navigate('/');
          setTimeout(() => {
            document.getElementById(link.sectionId!)?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        } else {
          document.getElementById(link.sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    },
    [navigate, location.pathname],
  );

  const goHome = useCallback(() => {
    if (location.pathname !== '/') {
      navigate('/');
      window.scrollTo({ top: 0 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [navigate, location.pathname]);

  const handleContact = useCallback(() => {
    setMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [navigate, location.pathname]);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  return (
    <nav className={`nav ${dark ? 'nav--dark' : ''} ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="nav__logo" onClick={goHome} data-cursor>
        <span className="nav__logo-mark">A</span>
        <span className="nav__logo-name">Akash Khangare</span>
      </div>

      <ul className="nav__links">
        {NAV_LINKS.map((link) => (
          <li key={link.label}>
            <button
              className={`nav__link ${link.path && location.pathname === link.path ? 'nav__link--active' : ''}`}
              onClick={() => handleNavClick(link)}
              data-cursor
            >
              {link.label}
            </button>
          </li>
        ))}
        <li>
          <button className="nav__cta" onClick={handleContact} data-cursor>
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
            key={link.label}
            className="nav__mobile-link"
            onClick={() => handleNavClick(link)}
            data-cursor
          >
            {link.label}
          </button>
        ))}
        <button
          className="nav__mobile-link nav__mobile-cta"
          onClick={handleContact}
          data-cursor
        >
          Let's Talk
        </button>
      </div>
    </nav>
  );
});

export default Nav;
