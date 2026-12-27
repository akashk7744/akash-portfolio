export interface Project {
  id: string;
  slug: string;
  title: string;
  category: string;
  desc: string;
  tags: string[];
  color: string;
  year: string;
  role: string;
  image: string;
  /** 'app' = square store icon (cover), 'web' = logo (contain) */
  imageType: 'app' | 'web';
  /** Overrides the folder card's logo tile ground when a mark needs its own. */
  logoBg?: string;
  /** Which card treatment the grid renders. Defaults to the wallet. */
  cardStyle?: 'folder' | 'wallet';
  link?: string;
}

export interface ProcessStep {
  num: string;
  title: string;
  icon: React.ReactNode;
  desc: string;
  tools: string[];
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  color: string;
}

export interface ContactLink {
  label: string;
  value: string;
  href: string;
}

export interface Stat {
  number: string;
  label: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  project: string;
  message: string;
}

export interface ProjectDetail {
  slug: string;
  title: string;
  category: string;
  year: string;
  role: string;
  client: string;
  duration: string;
  color: string;
  image: string;
  imageType: 'app' | 'web';
  link?: string;
  linkLabel?: string;
  heroDesc: string;
  challenge: string;
  approach: string;
  outcome: string;
  metrics: { label: string; value: string }[];
  process: { title: string; desc: string }[];
  tools: string[];
  screenshots?: string[];
  nextProject: string;
  /** The long-form case study, kept beside the original fields and never
      replacing them. Every entry is drawn from a source named in caseStudies.ts. */
  caseStudy?: CaseStudy;
}

/** A labelled statement and where it comes from, so the page can say so. */
export interface SourcedNote {
  label: string;
  text: string;
  source?: string;
}

export interface CaseStudy {
  /** 01: what the product is, in a sentence or two beyond the hero line. */
  overview: string;
  /** Platform, category, publisher and similar facts read off public listings. */
  context: { label: string; value: string }[];
  /** 02: my part, in first person, limited to what the project record supports. */
  role: { summary: string; items: string[] };
  /** 03: the challenge, broken into the specific problems it contains. */
  problems: string[];
  /** 04 */
  goals: { users: string[]; product: string[] };
  /** 05: what the design drew on. Never presented as research that did not happen. */
  discovery: SourcedNote[];
  /** 06: who the product says it is for, not invented personas. */
  audience: { name: string; need: string }[];
  /** 08: navigation as shipped, and the main journeys through it. */
  structure: {
    root: string;
    /** 'tabs' for a phone's bottom bar, 'sidebar' for a web app's rail. */
    kind: 'tabs' | 'sidebar' | 'modules';
    nodes: { label: string; children?: string[] }[];
    /** Spaces seen in the product whose place in the hierarchy is not known. */
    extras?: string[];
    flows: { name: string; steps: string[] }[];
  };
  /** 09: only values read from the product's own CSS or screens. */
  system: {
    colors: { name: string; hex: string; role: string }[];
    colorSource: string;
    type?: { family: string; use: string }[];
    patterns: string[];
  };
  /** 10 */
  features: { name: string; problem: string; solution: string; benefit: string }[];
  /** 11: index-matched to `screenshots`. */
  captions?: string[];
  /** 12 */
  impact: { value: string; label: string; source: string }[];
  quotes?: { text: string; cite: string }[];
  learnings: string[];
  next: string[];
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  desc: string;
  highlights: string[];
  tags: string[];
  color: string;
  logo?: string;
  url?: string;
}

export interface NavLink {
  label: string;
  sectionId?: string;
  path?: string;
}
