import { memo, useCallback } from 'react';
import { CONTACT_LINKS } from '@/data/contact';
import './Footer.css';

const Footer = memo(function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <footer className="footer" id="footer">
      <button
        className="footer__top"
        onClick={scrollToTop}
        aria-label="Scroll up to top"
        data-cursor
        data-magnetic
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M9 15V3M4 8l5-5 5 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="footer__inner">
        <div className="footer__left">
          <div className="footer__logo">
            <span className="footer__logo-mark">A</span>
            <span>Akash Khangare</span>
          </div>
          <p className="footer__tagline">Designing with intention. Shipping with care.</p>
        </div>

        <div className="footer__links">
          {CONTACT_LINKS.map(({ label, href }) => {
            const external = href.startsWith('http');
            return (
              <a
                key={label}
                href={href}
                className="footer__link"
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                data-cursor
              >
                <span className="footer__link-label">{label}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path
                    d="M2 7H12M8.5 3.5l3.5 3.5-3.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </a>
            );
          })}
        </div>
      </div>

      <div className="footer__bar">
        <p className="footer__copy">
          &copy; {year} Akash Khangare. All rights reserved.
          <span className="footer__available">
            <span className="footer__dot" />
            Available for freelance projects
          </span>
        </p>
      </div>
    </footer>
  );
});

export default Footer;
