import { Search, Crosshair, PenTool, Rocket } from 'lucide-react';
import type { ProcessStep } from '@/types';

export const PROCESS_STEPS: ProcessStep[] = [
  {
    num: '01',
    title: 'Discover',
    icon: <Search size={28} strokeWidth={1.5} />,
    desc: 'Deep-dive into user needs through interviews, surveys, analytics, and competitive analysis. I build empathy maps and define the real problem — not just the stated one.',
    tools: ['User Interviews', 'Analytics', 'Heuristic Review'],
  },
  {
    num: '02',
    title: 'Define',
    icon: <Crosshair size={28} strokeWidth={1.5} />,
    desc: 'Synthesize research into clear problem statements, personas, and success metrics. This phase aligns the team before a single pixel is placed.',
    tools: ['Journey Maps', 'HMW Statements', 'OKR Alignment'],
  },
  {
    num: '03',
    title: 'Design',
    icon: <PenTool size={28} strokeWidth={1.5} />,
    desc: 'Rapid ideation through sketches and wireframes, then high-fidelity prototypes. I design with systems thinking — every component is reusable and scalable.',
    tools: ['Figma', 'ProtoPie', 'Component Libraries'],
  },
  {
    num: '04',
    title: 'Deliver',
    icon: <Rocket size={28} strokeWidth={1.5} />,
    desc: 'Collaborate closely with engineers during handoff, conduct usability tests, iterate fast based on data, and measure outcomes against defined KPIs.',
    tools: ['Design Tokens', 'Usability Testing', 'Analytics Review'],
  },
];
