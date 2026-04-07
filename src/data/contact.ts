import type { ContactLink } from '@/types';

export const CONTACT_LINKS: ContactLink[] = [
  { label: 'Email', value: 'akash.khangare@gmail.com', href: 'mailto:akash.khangare@gmail.com' },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/akash-khangare',
    href: 'https://www.linkedin.com/in/akash-khangare',
  },
  { label: 'Behance', value: 'behance.net/akash-khangare', href: '#' },
  { label: 'Dribbble', value: 'dribbble.com/akash-khangare', href: '#' },
];

export const PROJECT_TYPES = [
  'Product Design',
  'UX Audit',
  'Design System',
  'Mobile App',
  'Web Platform',
  'Other',
] as const;
