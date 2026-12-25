import type { ComponentType } from 'react';
import type { CaseProps, Chapter } from '../utils';
import YokeYoga from './YokeYoga';
import Soul33 from './Soul33';
import CultureMax from './CultureMax';
import SailorsHub from './SailorsHub';
import LandRecords from './LandRecords';
import ClinicalCompass from './ClinicalCompass';
import IntrinsicValue from './IntrinsicValue';
import ReWater from './ReWater';
import Pinion from './Pinion';
import * as meta from './meta';

export interface CaseEntry {
  Component: ComponentType<CaseProps>;
  /** The sections this composition renders, for the chapter rail. */
  chapters: Chapter[];
  /** Names for the screenshots, where the composition knows what each shows. */
  captions?: string[];
}

/* One composition per project, keyed by slug. A project added to the data
   without a case here shows the not-found state, and the pager skips it,
   rather than borrowing another project's layout. */
export const CASES: Record<string, CaseEntry> = {
  'yoke-yoga': { Component: YokeYoga, chapters: meta.yokeYogaChapters },
  soul33: { Component: Soul33, chapters: meta.soul33Chapters },
  'culture-max': { Component: CultureMax, chapters: meta.cultureMaxChapters },
  sailorshub: { Component: SailorsHub, chapters: meta.sailorsHubChapters },
  landrecords: { Component: LandRecords, chapters: meta.landRecordsChapters },
  'clinical-compass-md': { Component: ClinicalCompass, chapters: meta.clinicalCompassChapters },
  intrinsicvalue: {
    Component: IntrinsicValue,
    chapters: meta.intrinsicValueChapters,
    captions: meta.intrinsicValueCaptions,
  },
  rewater: { Component: ReWater, chapters: meta.reWaterChapters },
  pinion: { Component: Pinion, chapters: meta.pinionChapters },
};
