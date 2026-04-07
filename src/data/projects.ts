import type { Project } from '@/types';

export const PROJECTS: Project[] = [
  {
    id: '01',
    title: 'Bloom Finance',
    category: 'FinTech · Mobile App',
    desc: 'Reimagining personal finance for millennials — a zero-friction banking app with biometric auth, smart spending insights, and real-time portfolio tracking.',
    tags: ['Research', 'Prototyping', 'iOS', 'System Design'],
    color: '#7A9E7E',
    year: '2024',
    role: 'Lead Designer',
  },
  {
    id: '02',
    title: 'Forma Studio',
    category: 'SaaS · Web Platform',
    desc: 'A collaborative design system management platform for distributed teams — think Figma meets Notion, with built-in version control for design tokens.',
    tags: ['UX Research', 'Design System', 'Web App', 'B2B'],
    color: '#C84B2F',
    year: '2024',
    role: 'Product Designer',
  },
  {
    id: '03',
    title: 'Aether Health',
    category: 'HealthTech · Dashboard',
    desc: 'A patient-centric telemedicine platform reducing cognitive load for both physicians and patients. Reduced appointment booking time by 68%.',
    tags: ['Accessibility', 'Dashboard', 'Data Viz', 'HIPAA'],
    color: '#D4A843',
    year: '2023',
    role: 'UX Lead',
  },
  {
    id: '04',
    title: 'Kinetic Commerce',
    category: 'E-Commerce · Redesign',
    desc: 'End-to-end redesign of a $200M retail platform, increasing checkout conversion by 34% through progressive disclosure and smart defaults.',
    tags: ['Conversion', 'A/B Testing', 'E-Com', 'Analytics'],
    color: '#0D0D0D',
    year: '2023',
    role: 'Senior Designer',
  },
];
