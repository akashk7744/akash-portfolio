export interface Certification {
  title: string;
  issuer: string;
  credentialId: string;
  date: string;
  url: string;
}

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
];
