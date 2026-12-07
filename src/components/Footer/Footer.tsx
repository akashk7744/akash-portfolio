import { memo, useCallback, type ReactNode } from 'react';
import { Mail, Phone } from 'lucide-react';
import { CONTACT_LINKS } from '@/data/contact';
import { useOffscreenPause } from '@/hooks/useOffscreenPause';
import './Footer.css';

/* Same approach the header takes: a glyph per contact channel, with LinkedIn set
   as a monogram in the UI font because lucide carries no brand marks. */
const CONTACT_GLYPHS: Record<string, ReactNode> = {
  Email: <Mail size={16} strokeWidth={2} />,
  Phone: <Phone size={16} strokeWidth={2} />,
  LinkedIn: <span className="footer__link-monogram">in</span>,
};

const Footer = memo(function Footer() {
  const year = new Date().getFullYear();
  const footerRef = useOffscreenPause<HTMLElement>();

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <footer ref={footerRef} className="footer" id="footer">
      <button
        className="footer__top"
        onClick={scrollToTop}
        aria-label="Scroll up to top"
        data-cursor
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

      {/* Decorative: the pen tool drawing a bézier, on a loop. The path `d` is
          mirrored into an offset-path in the stylesheet so the nib rides the same
          curve - the two have to be edited together. */}
      <svg
        className="footer__tool"
        viewBox="0 0 900 200"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <g className="footer__tool-handles" stroke="currentColor" strokeWidth="1">
          <line x1="40" y1="150" x2="200" y2="40" />
          <line x1="470" y1="110" x2="320" y2="200" />
          <line x1="470" y1="110" x2="600" y2="35" />
          <line x1="860" y1="70" x2="720" y2="180" />
          <circle cx="200" cy="40" r="3.5" />
          <circle cx="320" cy="200" r="3.5" />
          <circle cx="600" cy="35" r="3.5" />
          <circle cx="720" cy="180" r="3.5" />
        </g>

        <path
          className="footer__tool-path"
          pathLength={1}
          d="M40 150 C 200 40, 320 200, 470 110 C 600 35, 720 180, 860 70"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        <g className="footer__tool-anchors" stroke="currentColor" strokeWidth="1.5" fill="none">
          <rect x="35.5" y="145.5" width="9" height="9" />
          <rect x="465.5" y="105.5" width="9" height="9" />
          <rect x="855.5" y="65.5" width="9" height="9" />
        </g>

        <g className="footer__tool-nib">
          <path d="M0 -11 L7 7 L0 2.5 L-7 7 Z" fill="currentColor" />
        </g>
      </svg>

      <div className="footer__inner">
        <div className="footer__left">
          <div className="footer__logo">
            {/* Same portrait and availability signal the header carries. The
                "available" wording is not repeated here - the bar below already
                states it, so this one is decorative to a screen reader. */}
            <span className="footer__logo-portrait">
              <img
                className="footer__logo-avatar"
                src="/avatar.webp"
                alt="Akash Khangare"
                loading="lazy"
              />
              <span className="footer__logo-status" aria-hidden="true" />
            </span>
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
                <span className="footer__link-glyph" aria-hidden="true">
                  {CONTACT_GLYPHS[label]}
                </span>
                <span className="footer__link-label">{label}</span>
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
