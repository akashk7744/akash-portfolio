import type { SkillGroup } from '@/types';

export const SKILLS: SkillGroup[] = [
  { cat: 'Design', items: ['Figma', 'FigJam', 'Protopie', 'Lottie', 'After Effects', 'Principle'] },
  {
    cat: 'Research',
    items: [
      'User Interviews',
      'Usability Testing',
      'Journey Mapping',
      'Heuristics',
      'Card Sorting',
    ],
  },
  {
    cat: 'Delivery',
    items: ['Design Systems', 'Handoff', 'Component Libraries', 'Documentation', 'Storybook'],
  },
  {
    cat: 'Strategy',
    items: [
      'Product Thinking',
      'OKR Alignment',
      'Stakeholder Mgmt',
      'Data Analysis',
      'A/B Testing',
    ],
  },
];
