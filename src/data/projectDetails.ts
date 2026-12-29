import type { ProjectDetail } from '@/types';
import { CASE_STUDIES } from './caseStudies';

/**
 * Content below is drafted from each product's public store / website listing.
 * Descriptions are factual; metrics are included ONLY where a real figure is known.
 * Replace `challenge/approach/outcome/metrics/process/tools/client/duration`
 * with your real project specifics whenever you have them.
 */
const BASE_DETAILS: Record<string, ProjectDetail> = {
  sailorshub: {
    slug: 'sailorshub',
    title: 'SailorsHUB',
    category: 'Social · Mobile App',
    year: '2024',
    role: 'Sole UI/UX Designer',
    client: 'EC Infosolutions Pvt. Ltd.',
    duration: 'Mobile · iOS & Android',
    color: '#5D96AC',
    image: '/projects/sailorshub.jpg',
    imageType: 'app',
    link: 'https://apps.apple.com/in/app/sailorshub/id6670463822',
    linkLabel: 'View on App Store',
    heroDesc:
      'A dedicated social media platform for seafarers across the seven seas - focused on business, networking and job-seeking for the merchant navy community.',
    challenge:
      'Seafarers lacked a single professional space built around their world - finding jobs, staying connected while at sea, and tracking the documents their careers depend on. The experience had to feel social and effortless while handling profile, job and compliance data in one place.',
    approach:
      'I designed the app around a few clear pillars - a professional profile and resume, real-time job and vacancy listings, networking groups, a “Day Room” for arranging offline events, and document-validity tracking. Flows were kept simple and familiar so a global, non-uniform audience could adopt them without a learning curve.',
    outcome:
      'SailorsHUB shipped to both the App Store and Google Play as a social hub for the seafaring community, giving job seekers and companies a real-time place to connect around opportunities, news and events.',
    metrics: [],
    process: [
      {
        title: 'Discovery',
        desc: 'Mapped the seafarer journey - job hunting, networking and document management - to understand the core jobs-to-be-done for both crew and hiring companies.',
      },
      {
        title: 'Information Architecture',
        desc: 'Structured the app into distinct but connected spaces: profile & resume, jobs, groups, the Day Room, and document tracking.',
      },
      {
        title: 'UI Design',
        desc: 'Built a clean, trustworthy visual language with a maritime-inspired palette, designing screens for feed, listings, profiles and messaging.',
      },
      {
        title: 'Prototyping & Handoff',
        desc: 'Prototyped the key flows and prepared developer-ready specs and assets for iOS and Android delivery.',
      },
    ],
    tools: ['Figma', 'Prototyping', 'Design System', 'iOS', 'Android'],
    screenshots: [
      '/projects/sailorshub/shot-1.webp',
      '/projects/sailorshub/shot-2.webp',
      '/projects/sailorshub/shot-3.webp',
    ],
    nextProject: 'landrecords',
  },

  soul33: {
    slug: 'soul33',
    title: 'Soul33',
    category: 'Lifestyle · Mobile App',
    year: '2025',
    role: 'Sole UI/UX Designer',
    client: 'Gaia Chinniah Consultancy Ltd',
    duration: 'Mobile · iOS',
    color: '#B67CA0',
    image: '/projects/soul33.jpg',
    imageType: 'app',
    link: 'https://apps.apple.com/us/app/soul33/id1496751333',
    linkLabel: 'View on App Store',
    heroDesc:
      'The Beacon by Soul33 - a spiritual wellness app by international healer Gaia Chinniah, offering guided meditations, teachings on intuition and energy work.',
    challenge:
      'Spiritual guidance is deeply personal - the app had to feel calm, safe and supportive while bringing together many kinds of content: meditations, teachings, a magazine, mood tracking and community, without overwhelming the user.',
    approach:
      'I crafted a serene, unhurried interface that lets each feature breathe - guided meditations, a Spiritual Health Magazine, lunar-aligned mood tracking, a tarot oracle and group chat. Typography, spacing and a soft palette were used to create a sense of ritual and focus.',
    outcome:
      'Soul33 is live on the App Store with a 4.8★ average rating, offering members an ongoing space for guided meditation, reflection and spiritual growth.',
    metrics: [
      { label: 'App Store Rating, 14 Ratings', value: '4.8★' },
      { label: 'Platform', value: 'iOS' },
      { label: 'Category', value: 'Lifestyle' },
    ],
    process: [
      {
        title: 'Content Mapping',
        desc: 'Organised a broad content library - meditations, teachings, magazine, oracle and community - into a coherent, calm navigation.',
      },
      {
        title: 'Mood & Ritual',
        desc: 'Designed lunar-phase mood tracking and daily touchpoints that make the app a gentle part of a user’s routine.',
      },
      {
        title: 'Visual Language',
        desc: 'Developed a soft, spiritual aesthetic using considered typography, imagery and colour to evoke trust and stillness.',
      },
      {
        title: 'Prototyping',
        desc: 'Prototyped and refined the core flows for onboarding, meditation playback and community interaction.',
      },
    ],
    tools: ['Figma', 'Prototyping', 'Design System', 'iOS'],
    screenshots: [
      '/projects/soul33/shot-1.jpg',
      '/projects/soul33/shot-2.jpg',
      '/projects/soul33/shot-3.jpg',
      '/projects/soul33/shot-4.webp',
      '/projects/soul33/shot-5.webp',
      '/projects/soul33/shot-6.jpg',
    ],
    nextProject: 'culture-max',
  },

  'yoke-yoga': {
    slug: 'yoke-yoga',
    title: 'Yoke Yoga',
    category: 'Wellness · Mobile App',
    year: '2024',
    role: 'Sole UI/UX Designer',
    client: 'Yoke Yoga',
    duration: 'Mobile · iOS & Android',
    color: '#D08D0A',
    image: '/projects/yoke-yoga.webp',
    imageType: 'app',
    link: 'https://play.google.com/store/apps/details?id=com.yoke.yoga',
    linkLabel: 'View on Google Play',
    heroDesc:
      'A new social platform that connects you with authentic yoga through fun, creative, bite-sized short videos - accessible practice that can become a way of life.',
    challenge:
      'Traditional yoga apps can feel long-form and intimidating. Yoke needed to make authentic practice approachable for everyone by meeting people where they already are - short, scrollable video.',
    approach:
      'I designed a short-form, scroll-first experience - a familiar video feed reimagined for wellbeing - paired with a subscription-based “Yoga Solution Center” for deeper courses and downloads. The interface keeps the free scroll effortless while making the upgrade path clear.',
    outcome:
      'Yoke Yoga launched on Google Play and the App Store, turning yoga into a bite-sized daily habit with a free scroll and optional membership for longer practices.',
    metrics: [],
    process: [
      {
        title: 'Concept',
        desc: 'Reframed yoga instruction as short, accessible, scrollable video to lower the barrier to daily practice.',
      },
      {
        title: 'Feed Experience',
        desc: 'Designed the core vertical video feed and interactions so practice feels fun, social and frictionless.',
      },
      {
        title: 'Membership Flow',
        desc: 'Designed the Yoga Solution Center and subscription journey for unlimited courses, longer practices and downloads.',
      },
      {
        title: 'UI System',
        desc: 'Built a warm, calming component system that scales across the feed, library and profile.',
      },
    ],
    tools: ['Figma', 'Prototyping', 'Design System', 'iOS', 'Android'],
    screenshots: [
      '/projects/yoke-yoga/shot-1.webp',
      '/projects/yoke-yoga/shot-2.webp',
      '/projects/yoke-yoga/shot-3.jpg',
      '/projects/yoke-yoga/shot-4.jpg',
      '/projects/yoke-yoga/shot-5.webp',
      '/projects/yoke-yoga/shot-6.jpg',
      '/projects/yoke-yoga/shot-7.jpg',
      '/projects/yoke-yoga/shot-8.jpg',
    ],
    nextProject: 'soul33',
  },

  rewater: {
    slug: 'rewater',
    title: 'Plataforma RE Water',
    category: 'Water Tech · Mobile App',
    year: '2024',
    role: 'Sole UI/UX Designer',
    client: 'AirOWater',
    duration: 'Mobile · Android',
    color: '#2E9D96',
    image: '/projects/rewater.webp',
    imageType: 'web',
    link: 'https://play.google.com/store/apps/details?id=com.plataformarewater',
    linkLabel: 'View on Google Play',
    heroDesc:
      'Plataforma RE Water ensures access to pure, safe and sustainable drinking water using AirOWater’s Atmospheric Water Generator (AWG) technology that creates water directly from air humidity.',
    challenge:
      'Delivering water made from air is only half the story - customers also need to trust and manage it. The platform had to turn a novel hardware utility into an everyday consumer experience: monitoring consumption, paying bills and managing accounts, all with confidence in the water’s purity.',
    approach:
      'I designed a clear, reassuring platform around the essentials - real-time water consumption metering, a payment gateway, invoice generation and profile management. Technical AWG concepts were translated into calm, water-inspired screens that feel simple and trustworthy for a general audience.',
    outcome:
      'RE Water gives AirOWater customers a simple, transparent way to access clean water made from air - combining device metering with payments and billing in one approachable Android app.',
    metrics: [],
    process: [
      {
        title: 'Understanding the Utility',
        desc: 'Mapped how customers consume and pay for AWG water, so metering, billing and account management could feel effortless.',
      },
      {
        title: 'Metering & Payments',
        desc: 'Designed real-time consumption metering, a payment gateway and invoice generation into clear, trustworthy flows.',
      },
      {
        title: 'UI Design',
        desc: 'Created a fresh, water-inspired visual language emphasising purity, transparency and ease.',
      },
      {
        title: 'Handoff',
        desc: 'Delivered developer-ready screens and assets for Android.',
      },
    ],
    tools: ['Figma', 'Prototyping', 'IoT UX', 'Android'],
    screenshots: [
      '/projects/rewater/shot-1.jpg',
      '/projects/rewater/shot-2.webp',
      '/projects/rewater/shot-3.jpg',
      '/projects/rewater/shot-4.webp',
      '/projects/rewater/shot-5.webp',
      '/projects/rewater/shot-6.jpg',
    ],
    nextProject: 'pinion',
  },

  landrecords: {
    slug: 'landrecords',
    title: 'LandRecords.ai',
    category: 'GIS · Web Platform',
    year: '2024',
    role: 'Sole UI/UX Designer',
    client: 'LandRecords.ai',
    duration: 'Web · SaaS Platform',
    color: '#2FA37C',
    image: '/projects/landrecords.webp',
    imageType: 'web',
    link: 'https://landrecords.ai/',
    linkLabel: 'Visit Website',
    heroDesc:
      'Map your world, your way - powerful GIS made simple. An intuitive platform that turns complex geospatial data into actionable insight without deep technical expertise.',
    challenge:
      'GIS tools are powerful but notoriously complex. LandRecords.ai needed to make map-making, data organisation and collaboration approachable for professionals who aren’t GIS specialists - across property, natural resources and infrastructure.',
    approach:
      'I designed intuitive drawing tools for points, lines and polygons, hierarchical organisation with nested categories and tags, property-driven map styling, and real-time sharing. The interface hides GIS complexity behind clear, direct interactions.',
    outcome:
      'LandRecords.ai delivers a simple, collaborative mapping experience - letting teams create custom maps, attach unlimited attributes, generate reports and export data without specialist training.',
    metrics: [],
    process: [
      {
        title: 'Problem Framing',
        desc: 'Identified where existing GIS tools overwhelm non-expert users across property and infrastructure work.',
      },
      {
        title: 'Interaction Design',
        desc: 'Designed drawing tools and a hierarchical data model that feel direct and forgiving.',
      },
      {
        title: 'Visualization',
        desc: 'Created flexible, data-driven map styling and clean reporting layouts.',
      },
      {
        title: 'Collaboration',
        desc: 'Designed real-time sharing and stakeholder views for team workflows.',
      },
    ],
    tools: ['Figma', 'Web App', 'Design System', 'Data Viz'],
    nextProject: 'clinical-compass-md',
  },

  intrinsicvalue: {
    slug: 'intrinsicvalue',
    title: 'IntrinsicValue.ai',
    category: 'FinTech · Web Platform',
    year: '2024',
    role: 'Sole UI/UX Designer',
    client: 'IntrinsicValue.ai',
    duration: 'Web · SaaS Platform',
    color: '#5BA8D6',
    image: '/projects/intrinsicvalue.webp',
    imageType: 'web',
    link: 'https://intrinsicvalue.ai/',
    linkLabel: 'Visit Website',
    heroDesc:
      'Value investing meets artificial intelligence - calculate a stock’s intrinsic value instantly and access data-driven tools built on “facts over advice.”',
    challenge:
      'Investment analysis is dense and intimidating. The platform had to serve both value and momentum investors - from DCF-based intrinsic value to technical charting and AI sentiment - without becoming an overwhelming wall of data.',
    approach:
      'I organised a broad toolkit into clear investor journeys: an intrinsic value calculator and financial analysis for value investors, technical charting and trend signals for momentum investors, plus portfolio tracking, rankings and a dashboard. Data visualisation was designed to make complex numbers legible at a glance.',
    outcome:
      'IntrinsicValue.ai gives investors a single, data-driven workspace - combining fundamental analysis, technical indicators and AI sentiment to support informed decisions.',
    metrics: [],
    process: [
      {
        title: 'Structuring Complexity',
        desc: 'Split a large feature set into clear value-investor and momentum-investor journeys plus shared tools.',
      },
      {
        title: 'Dashboards & Charts',
        desc: 'Designed dashboards, rankings and financial data views that make dense numbers scannable.',
      },
      {
        title: 'Data Visualization',
        desc: 'Created charting and analysis screens balancing depth with clarity.',
      },
      {
        title: 'System Design',
        desc: 'Built a scalable component system to support the platform’s many analytical modules.',
      },
    ],
    tools: ['Figma', 'Web App', 'Data Viz', 'Design System'],
    screenshots: [
      '/projects/intrinsicvalue/dashnew.webp',
      '/projects/intrinsicvalue/myport.webp',
      '/projects/intrinsicvalue/FTSMTradingStrategynew.webp',
      '/projects/intrinsicvalue/ftsmalgonew.webp',
      '/projects/intrinsicvalue/techstrgnew.webp',
      '/projects/intrinsicvalue/newleaderbord1.webp',
    ],
    nextProject: 'rewater',
  },

  pinion: {
    slug: 'pinion',
    title: 'Pinion',
    category: 'AgriTech · Web Platform',
    year: '2024',
    role: 'Sole UI/UX Designer',
    client: 'SoilDX',
    duration: 'Web · Platform',
    color: '#8A6D3B',
    image: '/projects/pinion.svg',
    imageType: 'web',
    link: 'https://pinionfe.soildx.com/',
    linkLabel: 'Visit Website',
    heroDesc:
      'A soil-data web platform by SoilDX - a clean, structured interface for exploring and managing soil and land intelligence.',
    challenge:
      'Soil and land data is technical and detail-heavy. Pinion needed a clear, secure interface that lets professionals sign in and work with that intelligence without friction.',
    approach:
      'I designed a focused, credible interface - starting from a secure authentication experience with SSO - built to present structured soil and land data in an organised, easy-to-navigate way.',
    outcome:
      'Pinion provides SoilDX users with a streamlined web platform for working with soil and land data.',
    metrics: [],
    process: [
      {
        title: 'Access & Onboarding',
        desc: 'Designed a clear, secure sign-in with email/password and SSO options.',
      },
      {
        title: 'Information Structure',
        desc: 'Organised soil and land data into a navigable, understandable hierarchy.',
      },
      {
        title: 'UI Design',
        desc: 'Built a clean, professional interface suited to a data-heavy platform.',
      },
      {
        title: 'Handoff',
        desc: 'Delivered developer-ready screens and specifications for the web app.',
      },
    ],
    tools: ['Figma', 'Web App', 'Design System'],
    nextProject: 'yoke-yoga',
  },

  'culture-max': {
    slug: 'culture-max',
    title: 'Culture Max',
    category: 'Games · Mobile App',
    year: '2024',
    role: 'Sole UI/UX Designer',
    client: 'Culture Max',
    duration: 'Mobile · iOS & Android',
    color: '#02A4AB',
    image: '/projects/culture-max.webp',
    imageType: 'app',
    link: 'https://play.google.com/store/apps/details?id=com.culturemaxapk',
    linkLabel: 'View on Google Play',
    heroDesc:
      'A playful Marathi language and brain-teaser game - unique card puzzles and daily challenges that blend entertainment with multilingual learning for all ages.',
    challenge:
      'Learning games have to be genuinely fun first. Culture Max needed to make Marathi and Indian-script learning feel like play - engaging for an 8-year-old and an 80-year-old alike - while keeping people coming back.',
    approach:
      'I designed brain-boosting card games, multilingual script identification, daily challenges and leaderboards into a bright, energetic experience. The playful visual language and clear game flows keep the learning light and the competition motivating.',
    outcome:
      'Culture Max launched on Google Play as a fun, all-ages way to explore Marathi and Indian scripts through games, challenges and leaderboards.',
    metrics: [],
    process: [
      {
        title: 'Game Concept',
        desc: 'Shaped card-based puzzles and script-identification play that make language learning genuinely fun.',
      },
      {
        title: 'Engagement Loops',
        desc: 'Designed daily challenges and leaderboards to keep players returning and progressing.',
      },
      {
        title: 'Playful UI',
        desc: 'Created a bright, energetic visual style that works for a wide age range.',
      },
      {
        title: 'Prototyping',
        desc: 'Prototyped and refined the core gameplay and navigation for iOS and Android.',
      },
    ],
    tools: ['Figma', 'Prototyping', 'Game UI', 'iOS', 'Android'],
    screenshots: [
      '/projects/culture-max/shot-1.webp',
      '/projects/culture-max/shot-2.webp',
      '/projects/culture-max/shot-3.webp',
      '/projects/culture-max/shot-4.webp',
      '/projects/culture-max/shot-5.jpg',
      '/projects/culture-max/shot-6.webp',
      '/projects/culture-max/shot-7.webp',
    ],
    nextProject: 'sailorshub',
  },

  'clinical-compass-md': {
    slug: 'clinical-compass-md',
    title: 'Clinical Compass MD',
    category: 'HealthTech · Mobile App',
    year: '2026',
    role: 'Sole UI/UX Designer',
    client: 'EC Infosolutions Pvt. Ltd.',
    duration: 'Mobile · iOS',
    color: '#49708D',
    image: '/projects/clinical-compass-md.webp',
    imageType: 'app',
    link: 'https://apps.apple.com/in/app/clinical-compass-md/id6780408417',
    linkLabel: 'View on App Store',
    heroDesc:
      'Navigate medicine with confidence - a clinical decision-support tool that puts evidence-based, physician-verified guidance across medical specialties into one secure, fast interface built for busy clinical environments.',
    challenge:
      'Physicians make high-stakes decisions under time pressure, often juggling scattered guidelines across specialties. The app had to surface trustworthy, evidence-based guidance quickly and securely - usable in seconds at the point of care while protecting patient privacy and restricting access to verified clinicians.',
    approach:
      'I designed the experience around speed, trust and clarity - a secure physician authentication gate, a structured multi-specialty library, and fast, scannable guidance aligned with current clinical guidelines. Screens were kept calm and uncluttered so a clinician can find the right answer without friction, with room for the platform to expand into new specialties over time.',
    outcome:
      'Clinical Compass MD shipped to the App Store as a physician-only decision-support tool - delivering structured, evidence-based guidance across specialties in an interface designed for the pace of real clinical work.',
    metrics: [
      { label: 'Platform', value: 'iOS' },
      { label: 'Category', value: 'Health' },
      { label: 'Access', value: 'Physicians' },
    ],
    process: [
      {
        title: 'Discovery',
        desc: 'Mapped the clinician workflow at the point of care to understand where fast, trustworthy guidance matters most across specialties.',
      },
      {
        title: 'Access & Trust',
        desc: 'Designed a secure physician authentication flow and privacy-first patterns so only verified clinicians reach the guidance.',
      },
      {
        title: 'Information Architecture',
        desc: 'Structured multi-specialty content into a clear, scannable hierarchy built to expand as new specialties are added.',
      },
      {
        title: 'UI Design',
        desc: 'Built a calm, credible interface optimised for speed and legibility in busy clinical environments.',
      },
    ],
    tools: ['Figma', 'Prototyping', 'Design System', 'iOS'],
    screenshots: [
      '/projects/clinical-compass-md/shot-1.jpg',
      '/projects/clinical-compass-md/shot-2.jpg',
      '/projects/clinical-compass-md/shot-3.jpg',
      '/projects/clinical-compass-md/shot-4.jpg',
      '/projects/clinical-compass-md/shot-5.jpg',
      '/projects/clinical-compass-md/shot-6.jpg',
      '/projects/clinical-compass-md/shot-7.jpg',
    ],
    nextProject: 'intrinsicvalue',
  },
};

/* The long-form case study rides alongside each entry; the fields above stay
   exactly as they were. */
export const PROJECT_DETAILS: Record<string, ProjectDetail> = Object.fromEntries(
  Object.entries(BASE_DETAILS).map(([slug, detail]) => [
    slug,
    CASE_STUDIES[slug] ? { ...detail, caseStudy: CASE_STUDIES[slug] } : detail,
  ]),
);
