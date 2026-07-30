export interface Certification {
  title: string;
  issuer: string;
  credentialId: string;
  date: string;
  url: string;
}

/** The About section renders these in array order. */
export const CERTIFICATIONS: Certification[] = [
  {
    title: 'Advanced UI/UX Designing',
    issuer: 'Felix IT Systems',
    credentialId: '81225201',
    date: 'March 2023',
    url: 'https://www.credential.net/74ce1f69-22df-48cc-b22b-4693ffbabcf6#acc.zaeVdtLR',
  },
  {
    title: 'UI/UX Design Professional Certification',
    issuer: 'LearnTube.ai',
    credentialId: 'DJA-B-1-647385-0',
    date: 'November 2024',
    url: 'https://drive.google.com/file/d/1oDJQKqzSEE6q6e_CVVtw6V-2s4nC-r4O/view',
  },
  {
    title: 'Claude 101',
    issuer: 'Anthropic',
    credentialId: 'nrwcj4aqmtuz',
    date: 'July 2026',
    url: 'https://verify.skilljar.com/c/nrwcj4aqmtuz',
  },
  {
    title: 'Claude Code 101',
    issuer: 'Anthropic',
    credentialId: '9b3asse3sjfm',
    date: 'July 2026',
    url: 'https://verify.skilljar.com/c/9b3asse3sjfm',
  },
  {
    title: 'Introduction to Claude Cowork',
    issuer: 'Anthropic',
    credentialId: '5fz2isf7656s',
    date: 'July 2026',
    url: 'https://verify.skilljar.com/c/5fz2isf7656s',
  },
  {
    title: 'AI Fluency: Framework & Foundations',
    issuer: 'Anthropic',
    credentialId: '44zyruqfr4df',
    date: 'July 2026',
    url: 'https://verify.skilljar.com/c/44zyruqfr4df',
  },
  {
    title: 'AI Fluency for Builders',
    issuer: 'Anthropic',
    credentialId: 'fag8ox7xexyz',
    date: 'July 2026',
    url: 'https://verify.skilljar.com/c/fag8ox7xexyz',
  },
];
