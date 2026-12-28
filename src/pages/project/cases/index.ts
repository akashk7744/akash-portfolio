import { lazy, type ComponentType } from 'react';
import type { CaseProps, Chapter } from '../utils';
import * as meta from './meta';

type CaseComponent = ComponentType<CaseProps>;

export interface CaseEntry {
  /** The composition: the component itself once its chunk is in, otherwise a
      lazy stand-in that suspends until it is. */
  readonly Component: CaseComponent;
  /** Fetch the composition's chunk and stylesheet ahead of rendering it. */
  preload: () => Promise<unknown>;
  /** The sections this composition renders, for the chapter rail. */
  chapters: Chapter[];
  /** Names for the screenshots, where the composition knows what each shows. */
  captions?: string[];
}

/* Each composition is its own chunk: nine layouts and nine stylesheets are a
   lot to download and parse to read one of them. A chunk that has already
   arrived is handed over directly rather than through lazy(), which suspends
   for a beat even when the module is in hand - so a page that was warmed ahead
   (see App.tsx and Pager.tsx) opens without an empty frame. */
function split(
  load: () => Promise<{ default: CaseComponent }>,
  chapters: Chapter[],
  captions?: string[],
): CaseEntry {
  let ready: CaseComponent | undefined;
  const fetchCase = () =>
    load().then((m) => {
      ready = m.default;
      return m;
    });
  const Lazy = lazy(fetchCase);
  return {
    get Component() {
      return ready ?? Lazy;
    },
    // a failed warm-up is not an error: rendering the case asks again
    preload: () => fetchCase().catch(() => {}),
    chapters,
    captions,
  };
}

/* One composition per project, keyed by slug. A project added to the data
   without a case here shows the not-found state, and the pager skips it,
   rather than borrowing another project's layout. */
export const CASES: Record<string, CaseEntry> = {
  'yoke-yoga': split(() => import('./YokeYoga'), meta.yokeYogaChapters),
  soul33: split(() => import('./Soul33'), meta.soul33Chapters),
  'culture-max': split(() => import('./CultureMax'), meta.cultureMaxChapters),
  sailorshub: split(() => import('./SailorsHub'), meta.sailorsHubChapters),
  landrecords: split(() => import('./LandRecords'), meta.landRecordsChapters),
  'clinical-compass-md': split(() => import('./ClinicalCompass'), meta.clinicalCompassChapters),
  intrinsicvalue: split(
    () => import('./IntrinsicValue'),
    meta.intrinsicValueChapters,
    meta.intrinsicValueCaptions,
  ),
  rewater: split(() => import('./ReWater'), meta.reWaterChapters),
  pinion: split(() => import('./Pinion'), meta.pinionChapters),
};

/** Fetch every composition, one after another, so opening any of them is
    immediate. For pages that link to them all, once they have nothing better
    to do; a case study only warms its two neighbours (see Pager). */
export async function warmCases() {
  for (const entry of Object.values(CASES)) await entry.preload();
}
