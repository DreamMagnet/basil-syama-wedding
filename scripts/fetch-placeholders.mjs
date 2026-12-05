// Downloads the free Unsplash placeholder photos listed in src/config/wedding.js
// into src/assets/images/placeholders/. Run with: npm run placeholders
// (Real photos in src/assets/images always take priority over these.)
import { mkdir, writeFile, rm } from "node:fs/promises";
import { wedding } from "../src/config/wedding.js";

const dir = new URL("../src/assets/images/placeholders/", import.meta.url);
const ph = wedding.placeholders ?? {};
const jobs = [
  ["hero.jpg", ph.hero],
  ["couple.jpg", ph.couple],
  ["quote.jpg", ph.quote],
  ...(ph.gallery ?? []).map((id, i) => [`gallery/${String(i + 1).padStart(2, "0")}.jpg`, id]),
].filter(([, id]) => id);

await rm(dir, { recursive: true, force: true });
await mkdir(new URL("gallery/", dir), { recursive: true });
for (const [file, id] of jobs) {
  if (!/^photo-[\w-]+$/.test(id)) throw new Error(`Not an Unsplash photo id: ${id}`);
  const res = await fetch(`https://images.unsplash.com/${id}?w=2000&q=82&fm=jpg&fit=max`);
  if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) throw new Error(`${id}: HTTP ${res.status}`);
  await writeFile(new URL(file, dir), Buffer.from(await res.arrayBuffer()));
  console.log(`saved ${file} (${id})`);
}
