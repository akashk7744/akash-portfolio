import type { ProjectDetail } from '@/types';

export const PROJECT_DETAILS: Record<string, ProjectDetail> = {
  'bloom-finance': {
    slug: 'bloom-finance',
    title: 'Bloom Finance',
    category: 'FinTech · Mobile App',
    year: '2024',
    role: 'Lead Designer',
    client: 'Bloom Financial Services',
    duration: '6 months',
    color: '#7A9E7E',
    heroDesc:
      'Reimagining personal finance for millennials -- a zero-friction banking app with biometric auth, smart spending insights, and real-time portfolio tracking.',
    challenge:
      'Millennials were abandoning traditional banking apps due to cluttered interfaces and lack of actionable financial insights. Bloom needed a mobile-first experience that could compete with neobanks while maintaining the trust of a licensed financial institution.',
    approach:
      'I led a design sprint with 12 user interviews, created detailed journey maps for 3 core personas, and established a component-driven design system from day one. Every interaction was prototyped and tested with real users before engineering handoff.',
    outcome:
      'The redesigned app launched to 50K+ users in the first quarter. User engagement increased dramatically, with daily active users growing 3x compared to the legacy app. The design system reduced dev handoff time by 40%.',
    metrics: [
      { label: 'DAU Growth', value: '3x' },
      { label: 'Task Completion', value: '94%' },
      { label: 'App Store Rating', value: '4.8' },
      { label: 'Onboarding Drop-off', value: '-62%' },
    ],
    process: [
      {
        title: 'Research & Discovery',
        desc: 'Conducted 12 in-depth user interviews, competitive analysis of 8 fintech apps, and synthesized findings into 3 primary personas with detailed journey maps.',
      },
      {
        title: 'Information Architecture',
        desc: 'Restructured the app navigation from 7 top-level sections to 4, using card sorting sessions with 20 participants to validate the new hierarchy.',
      },
      {
        title: 'Design System',
        desc: 'Built a comprehensive design system with 120+ components, 8 color tokens, and responsive typography scale. Used atomic design principles for maximum reusability.',
      },
      {
        title: 'Prototyping & Testing',
        desc: 'Created high-fidelity prototypes in Figma and ProtoPie, ran 3 rounds of usability testing with 8 participants each, iterating on critical flows like onboarding and money transfer.',
      },
    ],
    tools: ['Figma', 'ProtoPie', 'Maze', 'Miro', 'Lottie', 'Jira'],
    nextProject: 'forma-studio',
  },
  'forma-studio': {
    slug: 'forma-studio',
    title: 'Forma Studio',
    category: 'SaaS · Web Platform',
    year: '2024',
    role: 'Product Designer',
    client: 'Forma Inc.',
    duration: '8 months',
    color: '#C84B2F',
    heroDesc:
      'A collaborative design system management platform for distributed teams -- think Figma meets Notion, with built-in version control for design tokens.',
    challenge:
      'Design teams at enterprise companies were struggling to maintain consistency across products. Existing tools lacked proper version control for design tokens and had no way to bridge the gap between design and engineering vocabularies.',
    approach:
      'Embedded with 3 enterprise design teams for 2 weeks each to understand their workflows. Built interactive prototypes of the token management system and iterated through 5 major versions before finding the right mental model.',
    outcome:
      'Forma Studio was adopted by 200+ design teams within 6 months of launch. The platform reduced design-to-dev handoff errors by 73% and cut design system maintenance time in half for enterprise clients.',
    metrics: [
      { label: 'Teams Onboarded', value: '200+' },
      { label: 'Handoff Errors', value: '-73%' },
      { label: 'Maintenance Time', value: '-50%' },
      { label: 'NPS Score', value: '72' },
    ],
    process: [
      {
        title: 'Contextual Inquiry',
        desc: 'Spent 6 weeks embedded with enterprise design teams, observing their design system workflows, pain points, and collaboration patterns firsthand.',
      },
      {
        title: 'Concept Validation',
        desc: 'Tested 3 fundamentally different interaction models for token management with 15 designers and 10 engineers to find the right abstraction layer.',
      },
      {
        title: 'Iterative Design',
        desc: 'Went through 5 major design iterations over 4 months, each informed by usability testing and analytics from the beta program with 30 early-access teams.',
      },
      {
        title: 'Design-Dev Bridge',
        desc: 'Collaborated with engineers to create a real-time sync between design tokens in Figma and code variables, ensuring single-source-of-truth integrity.',
      },
    ],
    tools: ['Figma', 'Storybook', 'Linear', 'Notion', 'Hotjar', 'Amplitude'],
    nextProject: 'aether-health',
  },
  'aether-health': {
    slug: 'aether-health',
    title: 'Aether Health',
    category: 'HealthTech · Dashboard',
    year: '2023',
    role: 'UX Lead',
    client: 'Aether Healthcare',
    duration: '5 months',
    color: '#D4A843',
    heroDesc:
      'A patient-centric telemedicine platform reducing cognitive load for both physicians and patients. Reduced appointment booking time by 68%.',
    challenge:
      'The existing telemedicine platform had a 45% abandonment rate during appointment booking. Physicians were spending more time navigating the dashboard than with patients. The system needed to serve both audiences without compromise.',
    approach:
      'Mapped the complete patient and physician journeys separately, identifying 14 friction points. Used progressive disclosure to simplify the booking flow from 8 steps to 3, while giving physicians a customizable dashboard with smart defaults.',
    outcome:
      'Appointment booking time dropped by 68%, physician dashboard satisfaction increased from 3.2 to 4.7 out of 5, and the platform passed WCAG 2.1 AA accessibility audit on first submission.',
    metrics: [
      { label: 'Booking Time', value: '-68%' },
      { label: 'Doctor Satisfaction', value: '4.7/5' },
      { label: 'Abandonment Rate', value: '-52%' },
      { label: 'Accessibility', value: 'AA' },
    ],
    process: [
      {
        title: 'Dual-User Research',
        desc: 'Conducted separate research tracks for patients (surveys, interviews) and physicians (contextual inquiry, diary studies) to understand both sides of the platform.',
      },
      {
        title: 'Accessibility Audit',
        desc: 'Performed comprehensive accessibility review against WCAG 2.1 AA standards, identifying 23 critical issues in the existing platform and establishing accessibility-first design principles.',
      },
      {
        title: 'Progressive Disclosure',
        desc: 'Redesigned the booking flow using progressive disclosure, reducing cognitive load by showing only relevant information at each step. Tested with elderly patients and tech-savvy millennials alike.',
      },
      {
        title: 'Dashboard Customization',
        desc: 'Built a modular dashboard system allowing physicians to arrange widgets, set smart defaults based on specialty, and surface the most-needed patient data within one click.',
      },
    ],
    tools: ['Figma', 'axe DevTools', 'UserTesting', 'Mixpanel', 'Zeplin', 'Confluence'],
    nextProject: 'kinetic-commerce',
  },
  'kinetic-commerce': {
    slug: 'kinetic-commerce',
    title: 'Kinetic Commerce',
    category: 'E-Commerce · Redesign',
    year: '2023',
    role: 'Senior Designer',
    client: 'Kinetic Retail Group',
    duration: '7 months',
    color: '#0D0D0D',
    heroDesc:
      'End-to-end redesign of a $200M retail platform, increasing checkout conversion by 34% through progressive disclosure and smart defaults.',
    challenge:
      'Kinetic\'s e-commerce platform had a checkout conversion rate 23% below industry average. Cart abandonment was highest on mobile, and the platform\'s outdated visual language was eroding brand trust with younger demographics.',
    approach:
      'Ran a comprehensive analytics deep-dive to identify the exact drop-off points, then conducted A/B tests on 12 different checkout variations. Combined quantitative data with qualitative insights from 20 user interviews to arrive at the optimal flow.',
    outcome:
      'Checkout conversion increased by 34%, mobile revenue grew by 41%, and average order value increased by 12% thanks to smart cross-sell recommendations placed at optimal points in the journey.',
    metrics: [
      { label: 'Conversion', value: '+34%' },
      { label: 'Mobile Revenue', value: '+41%' },
      { label: 'Avg Order Value', value: '+12%' },
      { label: 'Cart Abandonment', value: '-28%' },
    ],
    process: [
      {
        title: 'Analytics Deep-Dive',
        desc: 'Analyzed 6 months of user behavior data, identifying 8 critical drop-off points in the purchase funnel. Created heat maps and session recordings for the top 20 user flows.',
      },
      {
        title: 'Competitive Benchmarking',
        desc: 'Audited 15 competitor platforms across checkout UX, mobile experience, and visual design. Identified best practices and opportunities for differentiation.',
      },
      {
        title: 'A/B Testing Program',
        desc: 'Designed and ran 12 A/B tests over 3 months, testing everything from button placement to checkout flow length. Each test ran for a minimum of 2 weeks with statistical significance.',
      },
      {
        title: 'Visual Redesign',
        desc: 'Modernized the entire visual language while maintaining brand recognition. Created a new typography system, color palette, and illustration style that resonated with the target 25-40 demographic.',
      },
    ],
    tools: ['Figma', 'Google Analytics', 'Optimizely', 'Hotjar', 'Shopify Plus', 'Abstract'],
    nextProject: 'bloom-finance',
  },
};
