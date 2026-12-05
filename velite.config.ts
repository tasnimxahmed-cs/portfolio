import { defineCollection, defineConfig, s } from "velite";

// Content collections. Every string in content/ is copied from docs/content.md.
// A value that starts with "TODO:" renders as a visible [TODO: …] placeholder.

const href = s.string().regex(/^(https:\/\/|\/)/, "Links must be https:// or site-relative");
const link = s.object({ label: s.string(), href });
const channel = s.enum(["ch1", "ch2"]);

const site = defineCollection({
  name: "Site",
  pattern: "site.yml",
  single: true,
  schema: s.object({
    name: s.string(),
    shortName: s.string(),
    pronouns: s.string(),
    role: s.string(),
    tagline: s.string(),
    statusChip: s.string(),
    educationChip: s.string(),
    domain: s.string(),
    url: s.string().url(),
    email: s.string().email(),
    resume: href,
    headshot: s.object({ src: href, alt: s.string().min(1) }),
    links: s.object({ github: href, linkedin: href, youtube: href }),
    music: s.object({
      title: s.string(),
      action: link,
      stockLine: s.string(),
      catalogLabel: s.string(),
    }),
    lab: s.object({ label: s.string(), title: s.string(), line: s.string() }),
    contact: s.object({
      label: s.string(),
      heading: s.string(),
      line: s.string(),
      messageHref: href,
      bottomLine: s.string(),
    }),
  }),
});

const projects = defineCollection({
  name: "Project",
  pattern: "projects.yml",
  schema: s.object({
    slug: s.slug("projects"),
    kind: s.enum(["featured", "also"]),
    order: s.number().int(),
    title: s.string(),
    label: s.string().optional(),
    summary: s.string(),
    role: s.string().optional(),
    stack: s.array(s.string()).min(1),
    stats: s
      .array(s.object({ value: s.string(), label: s.string(), long: s.string().optional() }))
      .optional(),
    meta: s.array(s.string()).optional(),
    links: s.array(link).min(1),
    caseStudy: s.string().optional(),
  }),
});

const experience = defineCollection({
  name: "Experience",
  pattern: "experience.yml",
  schema: s.object({
    order: s.number().int(),
    dates: s.string(),
    company: s.string(),
    title: s.string(),
    current: s.boolean().default(false),
  }),
});

const arrangements = defineCollection({
  name: "Arrangement",
  pattern: "arrangements.yml",
  schema: s.object({
    order: s.number().int(),
    title: s.string(),
    artist: s.string(),
    // "Coming Soon" only: no prices, PDFs, store links or checkout until Tas says so.
    status: s.literal("Coming Soon"),
  }),
});

const releases = defineCollection({
  name: "Release",
  pattern: "releases.yml",
  schema: s.object({
    order: s.number().int(),
    title: s.string(),
    subtitle: s.string(),
    line: s.string(),
    spotify: href,
    spotifyEmbed: s.string().regex(/^https:\/\/open\.spotify\.com\/embed\/[^?]+$/),
    youtube: href,
  }),
});

const about = defineCollection({
  name: "About",
  pattern: "about.yml",
  single: true,
  schema: s.object({
    heading: s.string(),
    bio: s.string(),
    facts: s.array(s.object({ label: s.string(), channel, text: s.string() })).length(4),
  }),
});

export default defineConfig({
  root: "content",
  output: { data: ".velite", assets: "public/static", base: "/static/", clean: true },
  collections: { site, projects, experience, arrangements, releases, about },
});
