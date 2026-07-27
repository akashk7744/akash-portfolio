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

export interface SkillGroup {
  cat: string;
  items: string[];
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
