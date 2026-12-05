import { site } from "#content";

export const SITE_TITLE = `${site.name} · Full-Stack Software Engineer in NYC`;
export const SITE_DESCRIPTION = site.tagline;

/** Person structured data (schema.org), built only from content/site.yml. */
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    alternateName: site.shortName,
    url: site.url,
    image: new URL(site.headshot.src, site.url).toString(),
    jobTitle: "Full-Stack Software Engineer",
    description: site.tagline,
    email: `mailto:${site.email}`,
    alumniOf: { "@type": "CollegeOrUniversity", name: "Hunter College" },
    homeLocation: { "@type": "Place", name: "New York City" },
    sameAs: [site.links.github, site.links.linkedin, site.links.youtube],
  };
}

/** JSON for a <script> tag, with "<" escaped so content can never close the tag. */
export function safeJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
