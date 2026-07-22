import { memo } from 'react';
import { SOCIAL_LINKS } from '@/data/social';
import './Footer.css';

const Footer = memo(function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__left">
          <div className="footer__logo">
            <span className="footer__logo-mark">A</span>
            <span>Akash Khangare</span>
          </div>
          <p className="footer__tagline">Designing with intention. Shipping with care.</p>
        </div>
        <div className="footer__center">
          <p className="footer__copy">&copy; {year} Akash Khangare. All rights reserved.</p>
        </div>
        <div className="footer__right">
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              className="footer__social"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
      <div className="footer__bar">
        <span className="footer__available">
          <span className="footer__dot" />
          Available for freelance projects
        </span>
      </div>
    </footer>
  );
});

export default Footer;
