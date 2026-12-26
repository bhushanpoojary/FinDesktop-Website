import type { ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { DOC_PAGES } from './nav';
import { assignHeadingIds } from './headings';
import GettingStartedPage from './pages/GettingStartedPage';
import CoreConceptsPage from './pages/CoreConceptsPage';
import ConfigurationPage from './pages/ConfigurationPage';
import ExtensibilityPage from './pages/ExtensibilityPage';
import HowTosPage from './pages/HowTosPage';
import ApiReferencePage from './pages/ApiReferencePage';
import FaqPage from './pages/FaqPage';

export interface SearchEntry {
  url: string;
  page: string;
  title: string;
  text: string;
}

const PAGE_COMPONENTS: Record<string, ComponentType> = {
  '/getting-started': GettingStartedPage,
  '/core-concepts': CoreConceptsPage,
  '/configuration': ConfigurationPage,
  '/extensibility': ExtensibilityPage,
  '/how-tos': HowTosPage,
  '/api-reference': ApiReferencePage,
  '/faq': FaqPage,
};

const indexPage = (path: string, label: string, description: string): SearchEntry[] => {
  const Page = PAGE_COMPONENTS[path];
  const markup = renderToStaticMarkup(
    <MemoryRouter>
      <Page />
    </MemoryRouter>,
  );
  const doc = new DOMParser().parseFromString(markup, 'text/html');
  assignHeadingIds(doc);

  const pageEntry: SearchEntry = { url: path, page: label, title: label, text: description };
  const entries = [pageEntry];
  let current = pageEntry;

  doc.querySelectorAll('h2, h3, summary, p, li, pre').forEach((node) => {
    const content = node.textContent ?? '';
    if (node.matches('h2, h3, summary')) {
      current = { url: `${path}#${node.id}`, page: label, title: content, text: '' };
      entries.push(current);
    } else {
      current.text += ` ${content}`;
    }
  });

  return entries;
};

export const buildSearchIndex = (): SearchEntry[] =>
  DOC_PAGES.flatMap((page) => indexPage(page.path, page.label, page.description));
