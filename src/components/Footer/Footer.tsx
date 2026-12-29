import { memo, useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { CONTACT_LINKS } from '@/data/contact';
import { useOffscreenPause } from '@/hooks/useOffscreenPause';
import { glide } from '@/utils/motion';
import './Footer.css';

/* Same approach the header takes: a glyph per contact channel, with LinkedIn set
   as a monogram in the UI font because lucide carries no brand marks. */
const CONTACT_GLYPHS: Record<string, ReactNode> = {
  Email: <Mail size={16} strokeWidth={2} />,
  Phone: <Phone size={16} strokeWidth={2} />,
  LinkedIn: <span className="footer__link-monogram">in</span>,
};

/* A computer has nothing to dial a tel: link with - Windows asks which app to
   open, or opens none - so there a click copies the number instead and the
   label says so. Phones and tablets (no fine hover pointer) keep the call. If
   the clipboard is refused, the link carries on to tel: as before. */
const DESKTOP = '(hover: hover) and (pointer: fine)';
const COPIED_FOR = 2000;

const Footer = memo(function Footer() {
  const year = new Date().getFullYear();
  const footerRef = useOffscreenPause<HTMLElement>();
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const copyPhone = useCallback((e: MouseEvent<HTMLAnchorElement>, value: string, href: string) => {
    if (!window.matchMedia(DESKTOP).matches || !navigator.clipboard?.writeText) return;
    e.preventDefault();
    navigator.clipboard.writeText(value).then(
      () => {
        setCopied(true);
        window.clearTimeout(copiedTimer.current);
        copiedTimer.current = window.setTimeout(() => setCopied(false), COPIED_FOR);
      },
      () => {
        window.location.href = href;
      },
    );
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: glide() });
  }, []);

  return (
    <footer ref={footerRef} className="footer" id="footer">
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
        <div className="footer__identity">
          {/* Same portrait and availability signal the header carries. The dot
              is decorative to a screen reader - the pill beside it says it. */}
          <span className="footer__logo-portrait">
            <img className="footer__logo-avatar" src="/avatar.webp" alt="" loading="lazy" />
            <span className="footer__logo-status" aria-hidden="true" />
          </span>
          <div className="footer__intro">
            <p className="footer__tagline">
              Designing with intention.{' '}
              <br />
              Shipping with care.
            </p>
          </div>
        </div>

        {/* The contact channels sit between the identity and the top button,
            on the same line. */}
        <div className="footer__links">
          {CONTACT_LINKS.map(({ label, value, href }) => {
            const external = href.startsWith('http');
            const phone = href.startsWith('tel:');
            return (
              <a
                key={label}
                href={href}
                className="footer__link"
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...(phone ? { title: value, onClick: (e: MouseEvent<HTMLAnchorElement>) => copyPhone(e, value, href) } : {})}
                data-cursor
              >
                <span className="footer__link-glyph" aria-hidden="true">
                  {CONTACT_GLYPHS[label]}
                </span>
                {/* The resting label keeps its place while the confirmation is
                    up (hidden, not removed), so in the phone layout the
                    confirmation can sit over it without moving the row - see
                    .footer__link-copied. */}
                <span className="footer__link-label" {...(phone ? { 'aria-live': 'polite' as const } : {})}>
                  <span className={`footer__link-text${phone && copied ? ' is-hidden' : ''}`}>{label}</span>
                  {phone && copied && <span className="footer__link-copied">Number copied</span>}
                </span>
                <ArrowUpRight className="footer__link-arrow" size={18} strokeWidth={1.6} aria-hidden="true" />
              </a>
            );
          })}
        </div>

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
      </div>

      {/* The foot of the page: the name as a wordmark, set like the contact
          headline and cut off by the footer's bottom edge, with the copyright
          and availability in the corners beside it. The wordmark is
          decorative and hidden from screen readers; the name is already in
          the page header. */}
      <div className="footer__base">
        <div className="footer__base-row">
          <p className="footer__copy">
            &copy; {year} Akash Khangare.{' '}
            <span className="footer__copy-rights">All rights reserved.</span>
          </p>
          <p className="footer__wordmark" aria-hidden="true">
            A<span className="footer__wordmark-accent">k</span>ash
          </p>
          <p className="footer__available">
            <span className="footer__dot" aria-hidden="true" />
            Open to full-time roles and freelance projects
          </p>
        </div>
      </div>
    </footer>
  );
});

export default Footer;
