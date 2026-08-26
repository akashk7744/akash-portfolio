import { useId, type ReactElement } from 'react';

/* Medallion icons for the process steps.

   The stock line icons read as UI furniture next to a serif headline, so these
   are struck rather than drawn: each glyph sits on a small domed disc, lit from
   the top left the way the rest of the page is. The depth is all gradient and
   arc work - no bitmaps, no 3D payload - which keeps them sharp at any size and
   lets them recolour with the palette.

   The glyphs themselves are drawn for the step rather than borrowed from a
   general set: a constellation inside the lens for research, a bezier with its
   handles for design, and so on. */

export type ProcessIconName = 'discover' | 'define' | 'design' | 'deliver';

export interface ProcessIconProps {
  name: ProcessIconName;
  /** Medallion diameter in px. */
  size?: number;
}

/* Each glyph is drawn in a 24 unit box and centred by the transform below, so
   they can be tuned against each other without touching the medallion. */
const GLYPHS: Record<ProcessIconName, ReactElement> = {
  // a lens over a constellation - looking at the data, not just looking
  discover: (
    <>
      <circle cx="10.5" cy="10.5" r="6.6" />
      <path d="M15.4 15.4 20.8 20.8" strokeLinecap="round" />
      <path d="M7.9 12.1 10.6 8.9 13.1 12.6" strokeWidth="0.9" opacity="0.5" />
      <circle cx="7.9" cy="12.1" r="1" fill="currentColor" stroke="none" />
      <circle cx="10.6" cy="8.9" r="1" fill="currentColor" stroke="none" />
      <circle cx="13.1" cy="12.6" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  // a sighted target: rings narrowing onto a single point
  define: (
    <>
      <circle cx="12" cy="12" r="8.2" strokeWidth="1.2" opacity="0.4" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <path d="M12 1V3.6M12 20.4V23M1 12H3.6M20.4 12H23" strokeLinecap="round" />
    </>
  ),
  // a bezier with its handles still showing - the designer's own mark
  design: (
    <>
      <path d="M2.6 19.4C5.6 8.6 10.4 6.2 12.4 12.2S18.8 17 21.4 5.2" strokeLinecap="round" />
      <rect x="1" y="17.8" width="3.2" height="3.2" rx="0.6" fill="currentColor" stroke="none" />
      <rect x="19.8" y="3.6" width="3.2" height="3.2" rx="0.6" fill="currentColor" stroke="none" />
      <circle cx="12.4" cy="12.2" r="1.8" strokeWidth="1.2" />
    </>
  ),
  // a climbing curve rather than a rocket - shipped, then measured
  deliver: (
    <>
      <path d="M2.4 20.6C8.6 20.2 15.4 16.4 19.6 5.6" strokeLinecap="round" />
      <path d="M14.6 6.6 20.6 4.2 19.2 10.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6.2" cy="18.4" r="1" fill="currentColor" stroke="none" opacity="0.45" />
      <circle cx="10.4" cy="16.4" r="0.8" fill="currentColor" stroke="none" opacity="0.3" />
    </>
  ),
};

export default function ProcessIcon({ name, size = 52 }: ProcessIconProps) {
  /* Gradient ids are document-global, so four medallions on one page would all
     resolve to whichever defined it first. useId keeps them apart. */
  const uid = useId().replace(/:/g, '');
  const dome = `dome-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Lit from the top left, like the rest of the page. */}
        <radialGradient id={dome} cx="34%" cy="26%" r="82%">
          <stop offset="0%" stopColor="#fdfbf7" />
          <stop offset="58%" stopColor="#efeae1" />
          <stop offset="100%" stopColor="#dcd4c6" />
        </radialGradient>
      </defs>

      <circle cx="28" cy="28" r="26" fill={`url(#${dome})`} />

      {/* Highlight along the lit edge and shade along the far one - two arcs are
          enough to read as a raised disc against the flat section behind it. */}
      <path
        d="M6.4 20.1A23 23 0 0 1 39.5 8.1"
        stroke="#fffdfa"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M49.6 35.9A23 23 0 0 1 6.4 35.9"
        stroke="#b9ae9c"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.35"
      />
      <circle cx="28" cy="28" r="25.4" stroke="#8c8272" strokeWidth="1" opacity="0.3" />

      <g
        transform="translate(16 16)"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      >
        {GLYPHS[name]}
      </g>
    </svg>
  );
}
