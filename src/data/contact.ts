import type { ContactLink } from '@/types';

export const CONTACT_LINKS: ContactLink[] = [
  { label: 'Email', value: 'arya@design.co', href: 'mailto:arya@design.co' },
  { label: 'LinkedIn', value: 'linkedin.com/in/arya', href: '#' },
  { label: 'Dribbble', value: 'dribbble.com/arya', href: '#' },
  { label: 'Twitter', value: '@arya_ux', href: '#' },
];

export const PROJECT_TYPES = [
  'Product Design',
  'UX Audit',
  'Design System',
  'Mobile App',
  'Web Platform',
  'Other',
] as const;
