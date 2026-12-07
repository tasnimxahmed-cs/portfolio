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
    channelSwitch: s.object({ label: s.string(), title: s.string(), body: s.string() }),
    lab: s.object({ label: s.string(), title: s.string(), line: s.string() }),
    contact: s.object({
      heading: s.string(),
      messageHref: href,
      bottomLine: s.string(),
    }),
    contactPage: s.object({
      label: s.string(),
      title: s.string(),
      lead: s.string(),
      legend: s.string(),
      button: s.string(),
      privacy: s.string(),
      openTo: s.string(),
      commissions: s.string(),
      success: s.object({ title: s.string(), line: s.string() }),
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
    // The /work card (docs/content.md "All Projects page").
    work: s.object({
      status: s.string(),
      categories: s.array(s.enum(["full-stack", "data", "audio"])).min(1),
      summary: s.string(),
      // Chips when they differ from the home page stack.
      stack: s.array(s.string()).optional(),
      signature: s.object({ kind: s.enum(["kick", "step", "noise", "wave"]), seed: s.number() }),
      channel: channel.default("ch1"),
    }),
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

// A "TODO: …" string marks a fact Tas hasn't supplied yet; it renders as a placeholder.
const todo = s.string().regex(/^TODO:/, 'Unfilled facts start with "TODO:"');
const voicePart = s.object({ part: s.string(), abbr: s.string(), divisi: s.boolean() });

const arrangements = defineCollection({
  name: "Arrangement",
  pattern: "arrangements.yml",
  schema: s.object({
    slug: s.slug("arrangements"),
    order: s.number().int(),
    title: s.string(),
    artist: s.string(),
    // "Coming Soon" only: no prices, PDFs, store links or checkout until Tas says so.
    status: s.literal("Coming Soon"),
    voicing: s.union([s.literal("default"), s.array(voicePart).min(1)]),
    parts: s.string(),
    difficulty: s.union([s.enum(["Beginner", "Intermediate", "Advanced"]), todo]),
    length: s.string(),
    key: s.string(),
    solo: s.union([s.boolean(), todo]),
    vpPart: s.union([s.boolean(), todo]),
    learningTracks: s.union([s.boolean(), todo]),
    // Stored for later; never rendered while the status is "Coming Soon".
    price: s.union([s.number().positive(), todo]),
    description: s.string(),
    ranges: s.union([s.array(s.object({ part: s.string(), range: s.string() })), todo]),
    preview: s.string(),
    package: s.string(),
  }),
});

const arrangementsPage = defineCollection({
  name: "ArrangementsPage",
  pattern: "arrangements-page.yml",
  single: true,
  schema: s.object({
    label: s.string(),
    title: s.string(),
    lead: s.string(),
    commission: link,
    defaultVoicing: s.array(voicePart).min(1),
    howBuying: s.object({
      label: s.string(),
      title: s.string(),
      steps: s.array(s.object({ label: s.string(), title: s.string(), text: s.string() })).length(4),
    }),
    purchase: s.object({
      label: s.string(),
      button: s.string(),
      notify: link,
      included: s.array(s.string()),
      secure: s.string(),
      license: s.string(),
    }),
    faq: s.array(s.object({ q: s.string(), a: s.string() })),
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

const caseStudies = defineCollection({
  name: "CaseStudy",
  pattern: "case-studies/*.mdx",
  schema: s.object({
    slug: s.slug("case-studies"),
    title: s.string(),
    label: s.string(),
    lead: s.string(),
    description: s.string().max(200),
    site: link,
    overview: s.array(s.object({ label: s.string(), value: s.string(), accent: s.boolean().default(false) })),
    // A screenshot name from src/lib/case-shots.ts.
    hero: s.string(),
    results: s.array(
      s.object({ value: s.string(), label: s.string(), long: s.string().optional(), quiet: s.boolean().default(false) }),
    ),
    // The scale strip under the results (mono chips and an "as of" note).
    scale: s.object({ items: s.array(s.string()).min(1), note: s.string() }).optional(),
    next: s.object({ title: s.string(), href }),
    body: s.mdx(),
  }),
});

export default defineConfig({
  root: "content",
  output: { data: ".velite", assets: "public/static", base: "/static/", clean: true },
  collections: { site, projects, experience, arrangements, arrangementsPage, releases, about, caseStudies },
});
