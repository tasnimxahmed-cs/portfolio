import { caseStudies } from "#content";

// View-transition names for titles that morph into the next page's H1
// (DESIGN.md §9.6). Only titles that link to an internal page get one; a name
// with no partner on the next page would just sit still.

const caseStudySlugs = new Set(caseStudies.map((c) => c.slug));

export const projectTitleName = (slug: string) => (caseStudySlugs.has(slug) ? `project-title-${slug}` : undefined);

export const arrangementTitleName = (slug: string) => `arrangement-title-${slug}`;
