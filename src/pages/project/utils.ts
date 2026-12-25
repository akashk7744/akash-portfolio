import type { ProjectDetail } from '@/types';
import type { CardReturn } from '@/hooks/useCardReturn';

/* Constants, types and helpers shared by the case studies. Kept apart from
   the components in shared.tsx so that file exports components only. */

/* One motion language: expo-out for everything that enters. */
export const EASE = [0.16, 1, 0.3, 1] as const;

export interface BackTarget {
  to: string;
  label: string;
  state?: CardReturn;
}

export interface CaseProps {
  detail: ProjectDetail;
  back: BackTarget;
  /** The project's catalogue number, as the work grid shows it. */
  issue: string;
  /** Open the lightbox on screenshot `i`. */
  open: (i: number) => void;
}

export interface Chapter {
  id: string;
  label: string;
}

/* ── Facts ─────────────────────────────────────────────────────────────── */

export interface Fact {
  label: string;
  value: string;
}

/** Role, client and engagement type are the same kind of fact as a published
    metric; each composition decides how to set them. */
export function factsOf(detail: ProjectDetail): Fact[] {
  return [
    { label: 'Role', value: detail.role },
    { label: 'Client', value: detail.client },
    { label: 'Type', value: detail.duration },
    ...detail.metrics,
  ];
}

/** Where the live product sits, read from its link rather than kept as copy. */
export function liveWhere(link: string) {
  let host = '';
  try {
    host = new URL(link).hostname;
  } catch {
    return 'Live';
  }
  if (host === 'apps.apple.com') return 'Live on the App Store';
  if (host === 'play.google.com') return 'Live on Google Play';
  return 'Live on the web';
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

/* Where a product's logo carries a different colour from its page accent,
   the project name takes the logo's colour; every other name uses the accent. */
const LOGO_COLORS: Partial<Record<string, string>> = {
  landrecords: '#0B588D',
  intrinsicvalue: '#1CA517',
  pinion: '#017C3C',
};

export const brandOf = (slug: string, accent: string) => LOGO_COLORS[slug] ?? accent;
