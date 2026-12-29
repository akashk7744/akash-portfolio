/* What each page says about itself in its <head>: the search result's title and
   description, and the link preview's. Read by the pages (through usePageMeta)
   and by the build, which writes them into each page's own HTML file. */

export const SITE = 'https://akashkhangare.vercel.app';

export interface PageMeta {
  title: string;
  description: string;
}

const caseTitle = (name: string, kind: string) =>
  `${name}: ${kind} UX case study by Akash Khangare`;

/** Keyed by path. One entry per page that can be found by a search. */
export const PAGE_META: Record<string, PageMeta> = {
  '/': {
    title: 'Akash Khangare · UI/UX Designer in Pune, India',
    description:
      'Akash Khangare is a UI/UX designer in Pune, India, who turns complex products in health, finance and mapping into simple mobile and web apps.',
  },
  '/projects': {
    title: 'UI/UX projects and case studies · Akash Khangare',
    description:
      'Nine UI/UX case studies by Akash Khangare: mobile apps and web platforms in health, finance, mapping, wellness, games, water and agriculture.',
  },
  '/project/yoke-yoga': {
    title: caseTitle('Yoke Yoga', 'yoga app'),
    description:
      'How Akash Khangare designed Yoke Yoga, a social yoga app for iOS and Android that teaches through short, scrollable videos.',
  },
  '/project/soul33': {
    title: caseTitle('Soul33', 'wellness app'),
    description:
      'How Akash Khangare designed Soul33, a spiritual wellness app for iOS with guided meditations, lunar mood tracking and a tarot oracle.',
  },
  '/project/culture-max': {
    title: caseTitle('Culture Max', 'word game'),
    description:
      'How Akash Khangare designed Culture Max, a Marathi word game for Android and iOS with card puzzles, script challenges and daily idioms.',
  },
  '/project/sailorshub': {
    title: caseTitle('SailorsHUB', 'seafarer app'),
    description:
      'How Akash Khangare designed SailorsHUB, a social app for seafarers on iOS and Android with jobs, networking and document tracking.',
  },
  '/project/landrecords': {
    title: caseTitle('LandRecords.ai', 'GIS mapping'),
    description:
      'How Akash Khangare designed LandRecords.ai, a web GIS platform that lets teams draw, style and share maps without specialist training.',
  },
  '/project/clinical-compass-md': {
    title: caseTitle('Clinical Compass MD', 'healthcare app'),
    description:
      'How Akash Khangare designed Clinical Compass MD, an iOS decision-support app that gives physicians guideline-based answers at the point of care.',
  },
  '/project/intrinsicvalue': {
    title: caseTitle('IntrinsicValue.ai', 'fintech'),
    description:
      'How Akash Khangare designed IntrinsicValue.ai, a stock research platform with valuation tools, technical signals and portfolio tracking.',
  },
  '/project/rewater': {
    title: caseTitle('Plataforma RE Water', 'water app'),
    description:
      'How Akash Khangare designed Plataforma RE Water, an Android app for metering and paying for drinking water made from air.',
  },
  '/project/pinion': {
    title: caseTitle('Pinion', 'soil data platform'),
    description:
      'How Akash Khangare designed Pinion, a web platform by SoilDX for exploring and managing soil and land data in agriculture.',
  },
};

export const NOT_FOUND_META: PageMeta = {
  title: 'Page not found · Akash Khangare',
  description: 'This page does not exist or has been moved.',
};
