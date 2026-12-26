/**
 * Makes the light versions of the photos and films in public/local.
 *   node scripts/media.mjs          only what is missing
 *   node scripts/media.mjs --force  everything again
 * Needs ffmpeg with libsvtav1 for the films.
 */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir } from "node:fs/promises";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const ROOT = new URL("../public/local/", import.meta.url).pathname;
const force = process.argv.includes("--force");
const missing = (file) => force || !existsSync(file);

/** Large photos, shown through <Picture>: every width in AVIF and WebP. */
const RESPONSIVE = {
  "hero-graded": [736, 1104, 1472],
  "buda-petropolis": [640, 1000],
  "buda-connecticut": [800, 1600],
  "turma-infantil": [700, 1400],
  "turma-feminina": [750, 1500],
  // A newspaper clipping, as large as the scan the master sent.
  "imprensa/bi-mundial": [488],
  // Medals cut out of their photos.
  ...Object.fromEntries(
    [1994, 1995, 1996, 2004, 2013].map((year) => [
      `medalhas/m${year}`,
      [280, 560],
    ]),
  ),
  // The frames of the graduation, named q01 to q11.
  ...Object.fromEntries(
    Array.from({ length: 11 }, (_, i) => [
      `graduacao/q${String(i + 1).padStart(2, "0")}`,
      [1200, 1920],
    ]),
  ),
};

/** Upright crops for the menu: source, and what to keep in the middle (0 to 1). */
const MENU = {
  mestre: ["buda-petropolis", 0.5],
  turmas: ["turma-infantil", 0.45],
  graduacao: ["graduacao/q08", 0.5],
  galeria: ["galeria/podio", 0.5],
  equipe: ["galeria/pretas", 0.5],
  chegar: ["galeria/guarda", 0.5],
};

async function image(source, target, width, options) {
  if (!missing(target)) return;
  const picture = sharp(source).resize({ width, withoutEnlargement: true });
  await (
    target.endsWith("avif")
      ? picture.avif({ quality: 58, effort: 6, ...options })
      : picture.webp({ quality: 78, effort: 6, ...options })
  ).toFile(target);
}

for (const [name, widths] of Object.entries(RESPONSIVE))
  for (const width of widths)
    for (const type of ["avif", "webp"])
      await image(
        `${ROOT}${name}.webp`,
        `${ROOT}${name}-${width}.${type}`,
        width,
      );

await mkdir(`${ROOT}menu`, { recursive: true });
for (const [name, [source, middle]] of Object.entries(MENU)) {
  const base = `${ROOT}menu/${name}`;
  if (!missing(`${base}.webp`)) continue;
  const photo = sharp(`${ROOT}${source}.webp`);
  const { width, height } = await photo.metadata();
  const crop = Math.min(width, Math.round(height * 0.8));
  await photo
    .extract({
      left: Math.round((width - crop) * middle),
      top: 0,
      width: crop,
      height: Math.min(height, Math.round(crop * 1.25)),
    })
    .webp({ quality: 90 })
    .toFile(`${base}.webp`);
  for (const size of [160, 560, 1000])
    for (const type of ["avif", "webp"])
      await image(`${base}.webp`, `${base}-${size}.${type}`, size);
}

for (const folder of ["galeria", "videos"]) {
  const files = await readdir(ROOT + folder);
  for (const file of files) {
    const [, name] = file.match(/^([a-z]+)\.webp$/) ?? [];
    if (!name) continue;
    const base = `${ROOT}${folder}/${name}`;
    // The room on phones, and the row of thumbnails in the footer.
    await image(`${base}.webp`, `${base}-800.webp`, 800);
    if (missing(`${base}-mini.webp`))
      await sharp(`${base}.webp`)
        .resize({ width: 240, height: 320, fit: "cover" })
        .webp({ quality: 70, effort: 6 })
        .toFile(`${base}-mini.webp`);
  }
}

for (const file of await readdir(`${ROOT}videos`)) {
  const [, name] = file.match(/^([a-z-]+)\.mp4$/) ?? [];
  if (!name) continue;
  const target = `${ROOT}videos/${name}.av1.mp4`;
  if (!missing(target)) continue;
  await run("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    `${ROOT}videos/${file}`,
    "-c:v",
    "libsvtav1",
    "-preset",
    "5",
    "-crf",
    "38",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "copy",
    "-movflags",
    "+faststart",
    target,
  ]);
}
