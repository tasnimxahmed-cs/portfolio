// Builds the Velite content once so tests read the same data the site renders.
export default async function setup() {
  const { build } = await import("velite");
  await build({ clean: true, logLevel: "silent" });
}
