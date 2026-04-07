import { memo } from 'react';
import { MARQUEE_ITEMS } from '@/data/marquee';
import './Marquee.css';

const Marquee = memo(function Marquee() {
  const doubled = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="marquee">
      <div className="marquee__track">
        {doubled.map((item, i) => (
          <span key={i} className={item === '✦' ? 'marquee__dot' : 'marquee__item'}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
});

export default Marquee;
