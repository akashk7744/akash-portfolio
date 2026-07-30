/**
 * Decorative geometric marks for the certification cards.
 *
 * Purely ornamental - they carry no data and are hidden from assistive tech by
 * the card that renders them. Strokes inherit `currentColor` so a mark flips
 * from rust to cream along with its card's hover state.
 */

const MARKS = [
  /* wireframe pyramid */
  <>
    <path d="M28 6 50 46 6 46Z" />
    <path d="M28 6v40M28 6 17 46M28 6l11 40" />
  </>,
  /* intersecting circles */
  <>
    <circle cx="21" cy="23" r="13" />
    <circle cx="35" cy="23" r="13" />
    <circle cx="28" cy="35" r="13" />
  </>,
  /* isometric cubes */
  <>
    <g transform="translate(1 8)">
      <path d="M0 5 9 0 18 5v10l-9 5-9-5Z" />
      <path d="M0 5 9 10 18 5M9 10v10" />
    </g>
    <g transform="translate(19 18)">
      <path d="M0 5 9 0 18 5v10l-9 5-9-5Z" />
      <path d="M0 5 9 10 18 5M9 10v10" />
    </g>
    <g transform="translate(36 6)">
      <path d="M0 5 9 0 18 5v10l-9 5-9-5Z" />
      <path d="M0 5 9 10 18 5M9 10v10" />
    </g>
  </>,
  /* stacked layers */
  <>
    <path d="M28 22 50 34 28 46 6 34Z" />
    <path d="M28 15 50 27 28 39 6 27Z" />
    <path d="M28 8 50 20 28 32 6 20Z" />
  </>,
  /* cylinder */
  <>
    <ellipse cx="28" cy="22" rx="20" ry="8" />
    <ellipse cx="28" cy="22" rx="8.5" ry="3.4" />
    <path d="M8 22v10a20 8 0 0 0 40 0V22" />
  </>,
  /* node graph */
  <>
    <path d="M14 18 28 30 44 16M28 30 24 46M28 30 44 40" />
    <circle cx="14" cy="18" r="3.2" />
    <circle cx="44" cy="16" r="3.2" />
    <circle cx="28" cy="30" r="3.2" fill="currentColor" />
    <circle cx="24" cy="46" r="3.2" />
    <circle cx="44" cy="40" r="3.2" />
  </>,
  /* nested squares */
  <>
    <rect x="9" y="9" width="38" height="38" />
    <rect x="14.55" y="14.55" width="26.9" height="26.9" transform="rotate(45 28 28)" />
    <rect x="20" y="20" width="16" height="16" />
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
