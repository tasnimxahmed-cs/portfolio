import { about, experience, projects, site } from "#content";

export default function Home() {
  return (
    <main className="wrap section-y flex flex-col gap-4">
      <h1 className="text-display">{site.name}</h1>
      <p className="text-body-lg text-text-2">{site.tagline}</p>
      <p className="label text-muted">
        {projects.length} projects · {experience.length} roles · {about.facts.length} facts
      </p>
    </main>
  );
}
