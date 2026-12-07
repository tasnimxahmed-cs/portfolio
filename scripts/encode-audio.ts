// Encodes the WAV sources in public/audio/vp/ to web copies (DESIGN.md §6).
// Usage: pnpm audio [FILE.wav ...]   (all WAVs by default; needs ffmpeg on PATH; output is
// committed, so CI does not need it)
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SRC = join(process.cwd(), "public/audio/vp");
const OUT = join(SRC, "web");
mkdirSync(OUT, { recursive: true });

export const slug = (file: string) => file.replace(/\.wav$/i, "").toLowerCase().replace(/\s+/g, "-");

const targets = [
  { ext: "ogg", args: ["-c:a", "libopus", "-b:a", "96k"] },
  { ext: "m4a", args: ["-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart"] },
];

const only = process.argv.slice(2);
const files = readdirSync(SRC).filter((f) => /\.wav$/i.test(f) && (only.length === 0 || only.includes(f)));
if (only.length && files.length !== only.length) throw new Error(`Not found in ${SRC}: ${only.join(", ")}`);

for (const file of files) {
  for (const { ext, args } of targets) {
    const out = join(OUT, `${slug(file)}.${ext}`);
    const run = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(SRC, file), "-ac", "1", ...args, out], {
      stdio: "inherit",
    });
    if (run.status !== 0) throw new Error(`ffmpeg failed for ${file} -> ${ext}`);
  }
  console.log(`encoded ${file}`);
}
