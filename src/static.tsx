/* eslint-disable react-refresh/only-export-components -- never loaded by the dev server */
import type { ReactNode } from 'react';
import { prerender } from 'react-dom/static';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';
import Projects from '@/pages/Projects';
import ProjectDetail from '@/pages/ProjectDetail';
import { warmCases } from '@/pages/project/cases';
import { CONTACT_LINKS } from '@/data/contact';
import { PROJECTS } from '@/data/projects';
import { NOT_FOUND_META, PAGE_META, SITE } from '@/data/seo';
import { structuredData } from '@/data/structuredData';

/* The build's view of the site: it renders each page to HTML with the same
   components a visitor gets, so what a search engine or an assistant reads
   without running JavaScript is always what the page says. Loaded by
   scripts/static-pages.ts and by nothing in the browser. */

export { NOT_FOUND_META, PAGE_META, SITE, structuredData };

/* The compositions are lazy, and nothing more can be imported once the build
   has this module in hand. */
await warmCases();

const routes: ReactNode = (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/projects" element={<Projects />} />
    <Route path="/project/:slug" element={<ProjectDetail />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

/* A project the site shows but seo.ts does not name would go out as "not
   found", so the build stops instead. */
for (const { slug } of PROJECTS)
  if (!PAGE_META[`/project/${slug}`])
    throw new Error(`src/data/seo.ts has no entry for /project/${slug}`);

/** The page at `path` as React writes it. */
export async function render(path: string): Promise<string> {
  const errors: unknown[] = [];
  const { prelude } = await prerender(<StaticRouter location={path}>{routes}</StaticRouter>, {
    onError: (error) => void errors.push(error),
  });
  // half a page must not go out as if it were the whole one
  if (errors.length) throw errors[0];
  return new Response(prelude).text();
}

/** /llms.txt: the site in brief, for assistants that look for one. */
export function llmsTxt(): string {
  const link = (label: string) => CONTACT_LINKS.find((c) => c.label === label)!;
  return `# Akash Khangare

> ${PAGE_META['/'].description}

Akash is open to full-time roles and freelance projects, and works remotely with teams worldwide. Services: product design, UX audits, design systems, mobile apps and web platforms.

## Pages

- [Home](${SITE}/): about, experience, process, certifications and contact
- [All projects](${SITE}/projects): ${PAGE_META['/projects'].description}
- [Resume (PDF)](${SITE}/akash-khangare-resume.pdf)

## Case studies

${PROJECTS.map((p) => `- [${p.title}](${SITE}/project/${p.slug}): ${PAGE_META[`/project/${p.slug}`].description}`).join('\n')}

## Contact

- Email: ${link('Email').value}
- Phone: ${link('Phone').value}
- LinkedIn: ${link('LinkedIn').href}
`;
}
