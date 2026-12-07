// Experience Layer entry (DESIGN.md §9). Loaded after first paint by
// <ExperienceLoader>. Each effect is its own chunk, imported only when the page
// has something for it to act on. Every mount returns its teardown.

type Teardown = () => void;
type Module = { mount: (opts: { calm: boolean }) => Teardown };

export function mountExperience({ calm }: { calm: boolean }): Teardown {
  const cleanups: Teardown[] = [];
  let dead = false;
  const has = (selector: string) => document.querySelector(selector) !== null;
  const load = (pending: Promise<Module>) =>
    void pending.then((m) => {
      if (!dead) cleanups.push(m.mount({ calm }));
    });

  if (!calm) {
    if (has("[data-countup]")) load(import("./countup"));
    if (has("[data-spectrum]")) load(import("./rise"));
    if (has(".backdrop")) load(import("./backdrop"));
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      if (has(".card-spot")) load(import("./spotlight"));
      if (has("[data-spectrum]")) load(import("./eq"));
    }
  }

  return () => {
    dead = true;
    for (const cleanup of cleanups) cleanup();
  };
}
