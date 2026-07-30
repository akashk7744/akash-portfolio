import './CertMarks.css';

/**
 * Decorative geometric marks for the certification cards.
 *
 * Purely ornamental - they carry no data and are hidden from assistive tech by
 * the card that renders them. Strokes inherit `currentColor` so a mark flips
 * from rust to cream along with its card's hover state.
 *
 * Each mark runs its own ambient loop from CertMarks.css. Anything animated by
 * CSS must not also carry a `transform` presentation attribute - a CSS
 * transform replaces the attribute outright - so positioned pieces are wrapped
 * in an outer <g> that holds the offset while the inner node animates.
 */

const MARKS = [
  /* wireframe pyramid */
  <>
    <path d="M28 6 50 46 6 46Z" />
    <path className="m1__fan" pathLength={100} d="M28 6v40M28 6 17 46M28 6l11 40" />
  </>,
  /* intersecting circles */
  <>
    <circle className="m2__ring" cx="21" cy="23" r="13" />
    <circle className="m2__ring" cx="35" cy="23" r="13" style={{ animationDelay: '0.45s' }} />
    <circle className="m2__ring" cx="28" cy="35" r="13" style={{ animationDelay: '0.9s' }} />
  </>,
  /* isometric cubes */
  <>
    <g transform="translate(1 8)">
      <g className="m3__cube">
        <path d="M0 5 9 0 18 5v10l-9 5-9-5Z" />
        <path d="M0 5 9 10 18 5M9 10v10" />
      </g>
    </g>
    <g transform="translate(19 18)">
      <g className="m3__cube" style={{ animationDelay: '0.4s' }}>
        <path d="M0 5 9 0 18 5v10l-9 5-9-5Z" />
        <path d="M0 5 9 10 18 5M9 10v10" />
      </g>
    </g>
    <g transform="translate(36 6)">
      <g className="m3__cube" style={{ animationDelay: '0.8s' }}>
        <path d="M0 5 9 0 18 5v10l-9 5-9-5Z" />
        <path d="M0 5 9 10 18 5M9 10v10" />
      </g>
    </g>
  </>,
  /* stacked layers */
  <>
    <path className="m4__base" d="M28 22 50 34 28 46 6 34Z" />
    <path d="M28 15 50 27 28 39 6 27Z" />
    <path className="m4__top" d="M28 8 50 20 28 32 6 20Z" />
  </>,
  /* cylinder */
  <>
    <g className="m5__body">
      <ellipse cx="28" cy="22" rx="20" ry="8" />
      <path d="M8 22v10a20 8 0 0 0 40 0V22" />
      <ellipse className="m5__bore" cx="28" cy="22" rx="8.5" ry="3.4" />
    </g>
  </>,
  /* node graph */
  <>
    <path className="m6__edges" pathLength={100} d="M14 18 28 30 44 16M28 30 24 46M28 30 44 40" />
    <circle className="m6__node" cx="14" cy="18" r="3.2" />
    <circle className="m6__node" cx="44" cy="16" r="3.2" style={{ animationDelay: '0.5s' }} />
    <circle className="m6__node" cx="24" cy="46" r="3.2" style={{ animationDelay: '1s' }} />
    <circle className="m6__node" cx="44" cy="40" r="3.2" style={{ animationDelay: '1.5s' }} />
    <circle className="m6__hub" cx="28" cy="30" r="3.2" fill="currentColor" />
  </>,
  /* nested squares */
  <>
    <rect className="m7__outer" x="9" y="9" width="38" height="38" />
    <rect className="m7__diamond" x="14.55" y="14.55" width="26.9" height="26.9" />
    <rect className="m7__inner" x="20" y="20" width="16" height="16" />
  </>,
];

export default function CertMark({ index }: { index: number }) {
  return (
    <svg
      className="cert-card__mark"
      viewBox="0 0 56 56"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {MARKS[index % MARKS.length]}
    </svg>
  );
}
