import { CERTIFICATIONS } from './certifications';
import { CONTACT_LINKS } from './contact';
import { EXPERIENCES } from './experience';
import { PROJECT_DETAILS } from './projectDetails';
import { PROJECTS } from './projects';
import { PAGE_META, SITE } from './seo';

/* The same facts the pages state, in the schema.org vocabulary search engines
   and assistants read. Used by the build only (src/static.tsx), so none of it
   is downloaded by visitors as code. Every value is either read from the
   site's own data or a fact from the résumé; there are no ratings here, since
   marking up reviews of one's own work is against Google's guidelines. */

const PERSON = `${SITE}/#person`;
const WEBSITE = `${SITE}/#website`;

const contact = (label: string) => CONTACT_LINKS.find((c) => c.label === label)!;
const job = EXPERIENCES[0];
const training = EXPERIENCES[1];

const person = {
  '@type': 'Person',
  '@id': PERSON,
  name: 'Akash Khangare',
  alternateName: 'Akash Bhagwan Khangare',
  jobTitle: 'UI/UX Designer',
  description: PAGE_META['/'].description,
  url: `${SITE}/`,
  image: `${SITE}/akash-portrait.jpg`,
  email: contact('Email').href,
  telephone: contact('Phone').href.replace('tel:', ''),
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Pune',
    addressRegion: 'Maharashtra',
    addressCountry: 'IN',
  },
  sameAs: [contact('LinkedIn').href],
  worksFor: { '@type': 'Organization', name: job.company, url: job.url },
  alumniOf: [
    {
      '@type': 'CollegeOrUniversity',
      name: 'K.A.A.N.M.S. Arts, Commerce & Science College, Satana',
    },
    { '@type': 'EducationalOrganization', name: training.company, url: training.url },
  ],
  knowsAbout: [
    'UI design',
    'User experience design',
    'Product design',
    'Mobile app design',
    'Web platform design',
    'Design systems',
    'UX audits',
    'Prototyping',
    'Figma',
  ],
  hasCredential: CERTIFICATIONS.map((c) => ({
    '@type': 'EducationalOccupationalCredential',
    name: c.title,
    credentialCategory: 'certificate',
    recognizedBy: { '@type': 'Organization', name: c.issuer },
    url: c.url,
  })),
};

const website = {
  '@type': 'WebSite',
  '@id': WEBSITE,
  name: 'Akash Khangare',
  url: `${SITE}/`,
  inLanguage: 'en',
  author: { '@id': PERSON },
};

/** Enough of the person for a page other than the home page to stand alone. */
const author = { '@type': 'Person', '@id': PERSON, name: person.name, url: person.url };

const crumbs = (...trail: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: SITE + path,
  })),
});

function graphFor(path: string): object[] {
  const { title, description } = PAGE_META[path];
  const url = SITE + path;

  if (path === '/')
    return [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE },
        mainEntity: { '@id': PERSON },
      },
      person,
      website,
    ];

  if (path === '/projects')
    return [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: 'en',
        isPartOf: website,
        author,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: PROJECTS.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: p.title,
            url: `${SITE}/project/${p.slug}`,
          })),
        },
      },
      crumbs(['Home', '/'], ['Projects', path]),
    ];

  const detail = PROJECT_DETAILS[path.replace('/project/', '')];
  return [
    {
      '@type': 'CreativeWork',
      '@id': `${url}#case-study`,
      url,
      name: title,
      headline: title,
      description,
      genre: 'UI/UX case study',
      inLanguage: 'en',
      image: SITE + detail.image,
      author,
      isPartOf: website,
      about: {
        '@type': 'Thing',
        name: detail.title,
        description: detail.caseStudy?.overview ?? detail.heroDesc,
        url: detail.link,
      },
      keywords: [...detail.category.split(' · '), detail.duration.split(' · ')[1], 'UI/UX design'],
    },
    crumbs(['Home', '/'], ['Projects', '/projects'], [detail.title, path]),
  ];
}

export const structuredData = (path: string) => ({
  '@context': 'https://schema.org',
  '@graph': graphFor(path),
});
