import type { ContactLink } from '@/types';

export const CONTACT_LINKS: ContactLink[] = [
  { label: 'Email', value: 'akashkk937@gmail.com', href: 'mailto:akashkk937@gmail.com' },
  { label: 'Phone', value: '+91 77449 70605', href: 'tel:+917744970605' },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/akash-khangare-507513245',
    href: 'https://www.linkedin.com/in/akash-khangare-507513245/',
  },
];

export const PROJECT_TYPES = [
  'Product Design',
  'UX Audit',
  'Design System',
  'Mobile App',
  'Web Platform',
  'Other',
] as const;
