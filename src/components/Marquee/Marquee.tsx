import { memo } from 'react';
import { Diamond } from 'lucide-react';
import { MARQUEE_ITEMS } from '@/data/marquee';
import './Marquee.css';

const SEPARATOR = '✦';

const Marquee = memo(function Marquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="marquee">
      <div className="marquee__track">
        {doubled.map((item, i) =>
          item === SEPARATOR ? (
            <span key={i} className="marquee__dot" aria-hidden="true">
              <Diamond size={10} strokeWidth={2.5} />
            </span>
          ) : (
            <span key={i} className="marquee__item">
              {item}
            </span>
          ),
        )}
      </div>
    </div>
  );
});

export default Marquee;
