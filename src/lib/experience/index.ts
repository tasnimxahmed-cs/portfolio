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

  // The signal thread also has a Calm form: fully drawn and still.
  if (has("[data-thread]")) load(import("./thread"));

  if (!calm) {
    if (has("[data-rule]")) load(import("./rules"));
    if (has("[data-decode]")) load(import("./decode"));
    if (has("[data-countup]")) load(import("./countup"));
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (has("#top .scope-root") && fine) load(import("./parallax"));
    if (has("[data-magnetic]") && fine) load(import("./magnetic"));
  }

  return () => {
    dead = true;
    for (const cleanup of cleanups) cleanup();
  };
}
