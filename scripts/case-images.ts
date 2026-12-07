// Converts the approved Full Score screenshots to WebP for the case study.
//   pnpm tsx scripts/case-images.ts [sourceDir]
// Only these six files are used: the others in the folder can show real
// business data. Each one was checked by eye for demo or replaced data.
// Output keeps the 2x resolution; pages render them at half size.

import { mkdirSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

const source =
  process.argv[2] ?? join(process.cwd(), "..", "portfolio-assets", "full-score", "screenshots");
const out = join(process.cwd(), "public", "images", "work", "full-score");

type Box = { left: number; top: number; width: number; height: number };

/**
 * The bounding box of a card that is lighter than the page behind it, found
 * along the middle row and a column inside the card, padded by `pad` px.
 */
async function cardBox(file: string, pad: number): Promise<Box> {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const lum = (x: number, y: number) => {
    const i = (y * info.width + x) * 3;
    return data[i] + data[i + 1] + data[i + 2];
  };
  const bg = lum(4, 4);
  const lighter = (x: number, y: number) => lum(x, y) > bg + 12;
  const midY = Math.round(info.height / 2);
  let left = 0;
  while (left < info.width && !lighter(left, midY)) left++;
  let right = info.width - 1;
  while (right > 0 && !lighter(right, midY)) right--;
  const probeX = left + 60;
  let top = 0;
  while (top < info.height && !lighter(probeX, top)) top++;
  let bottom = info.height - 1;
  while (bottom > 0 && !lighter(probeX, bottom)) bottom--;
  const x0 = Math.max(0, left - pad);
  const y0 = Math.max(0, top - pad);
  const x1 = Math.min(info.width, right + 1 + pad);
  const y1 = Math.min(info.height, bottom + 1 + pad);
  return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
}

const IMAGES: { from: string; to: string; crop?: (file: string) => Promise<Box> }[] = [
  { from: "01-tickets-page-desktop.png", to: "tickets-page.webp" },
  { from: "12-member-home-phone.png", to: "member-app.webp" },
  // The email card, centered on the page, plus 48px.
  { from: "08-email-ticket-confirmation-desktop.png", to: "confirmation-email.webp", crop: (f) => cardBox(f, 48) },
  { from: "03-event-analytics-desktop.png", to: "event-analytics.webp" },
  // The Recent Financial Activity card, cut right after the Amount column: the
  // Balance column's replaced numbers don't add up, so it stays out.
  {
    from: "13-member-home-desktop.png",
    to: "member-ledger.webp",
    crop: async () => ({ left: 1455, top: 844, width: 2300 - 1455, height: 1527 - 844 }),
  },
  { from: "23-push-optin-card-phone.png", to: "push-optin.webp" },
];

async function main() {
  mkdirSync(out, { recursive: true });
  for (const image of IMAGES) {
    const file = join(source, image.from);
    let pipeline = sharp(file);
    if (image.crop) pipeline = pipeline.extract(await image.crop(file));
    const result = await pipeline.webp({ quality: 85 }).toFile(join(out, image.to));
    console.log(`${image.to}  ${result.width}x${result.height}  ${(result.size / 1024).toFixed(0)} KB`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
