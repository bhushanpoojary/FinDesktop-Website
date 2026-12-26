const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'section';

/**
 * Gives every linkable heading a stable id. The live page and the search index
 * both use this, so search results always point at an existing anchor.
 */
export function assignHeadingIds(root: ParentNode): HTMLElement[] {
  const seen = new Map<string, number>();
  const headings = Array.from(root.querySelectorAll<HTMLElement>('h2, h3, summary'));

  headings.forEach((heading) => {
    const slug = slugify(heading.textContent ?? '');
    const count = (seen.get(slug) ?? 0) + 1;
    seen.set(slug, count);
    heading.id = count === 1 ? slug : `${slug}-${count}`;
  });

  return headings;
}
