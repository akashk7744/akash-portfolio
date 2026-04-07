export interface Project {
  id: string;
  title: string;
  category: string;
  desc: string;
  tags: string[];
  color: string;
  year: string;
  role: string;
}

export interface SkillGroup {
  cat: string;
  items: string[];
}

export interface ProcessStep {
  num: string;
  title: string;
  icon: string;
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

export interface NavLink {
  label: string;
  sectionId: string;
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
