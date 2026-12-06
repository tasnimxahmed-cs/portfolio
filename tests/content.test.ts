import { describe, expect, it } from "vitest";

import { about, arrangements, experience, projects, releases, site } from "#content";

// Spot-checks against the site content source. Any change here must change there first.
describe("site content", () => {
  it("has the approved identity strings", () => {
    expect(site.name).toBe("Tasnim Ahmed");
    expect(site.pronouns).toBe("he/him");
    expect(site.statusChip).toBe("Open to New-Grad SWE Roles · NYC");
    expect(site.educationChip).toBe("Hunter CS '26");
    expect(site.resume).toBe("/resume.pdf");
    expect(site.tagline).toBe(
      "Full-stack software engineer in NYC. I ship production software that real people use, and I beatbox, arrange, and mix a cappella.",
    );
  });

  it("features exactly three projects, in order", () => {
    const featured = projects.filter((p) => p.kind === "featured").sort((a, b) => a.order - b.order);
    expect(featured.map((p) => p.title)).toEqual(["Full Score A Cappella", "HuLA · Hunter Logic App", "Thurman Plate"]);
    expect(featured[0].stats?.map((s) => s.value)).toEqual(["235+", "~$300 → ~$1k"]);
  });

  it("lists the mission log newest first with one current role", () => {
    const sorted = [...experience].sort((a, b) => a.order - b.order);
    expect(sorted.map((r) => r.dates)).toEqual(["Sep 2026 – Now", "Jan – Oct 2026", "Sep 2025 – Mar 2026", "Jun 2023 – Aug 2024"]);
    expect(experience.filter((r) => r.current)).toHaveLength(1);
  });

  it("keeps arrangements at Coming Soon with no prices or store links", () => {
    expect(arrangements).toHaveLength(3);
    for (const a of arrangements) {
      expect(a.status).toBe("Coming Soon");
      // No real price until Tas says so: the field stays an unfilled TODO.
      expect(typeof a.price === "string" && a.price.startsWith("TODO:")).toBe(true);
    }
    // No dollar amounts, store links or file URLs anywhere in the data.
    expect(JSON.stringify(arrangements)).not.toMatch(/\$\d|https?:|\.pdf"/i);
  });

  it("uses the Spotify embed without tracking parameters", () => {
    expect(releases[0].spotifyEmbed).toBe("https://open.spotify.com/embed/album/3DZ9IbIAfWmvgeXRtnjklT");
  });

  it("orders the About facts as approved", () => {
    expect(about.facts.map((f) => f.label)).toEqual(["Vocal Percussion", "Looking Up", "Coffee", "E-Sports"]);
  });

  it("never contains a phone number, 'Résumé', or intentionally excluded topics", () => {
    const all = JSON.stringify({ site, projects, experience, arrangements, releases, about });
    expect(all).not.toMatch(/\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/);
    expect(all).not.toMatch(/Résumé/);
    expect(all).not.toMatch(/woodwork|solder|GPA|dropship/i);
  });
});
