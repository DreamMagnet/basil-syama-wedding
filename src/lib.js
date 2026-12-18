// Small helpers shared by the page and the calendar file.
import { getImage } from "astro:assets";

export const toUTCStamp = (iso) =>
  new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export const googleCalUrl = (ev, couple) => {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `${couple} · ${ev.name}`,
    dates: `${toUTCStamp(ev.start)}/${toUTCStamp(ev.end)}`,
    details: `${ev.subtitle}. Map: ${ev.mapUrl}`,
    location: `${ev.venue}, ${ev.address}`,
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${p}`;
};

// Google Maps directions to the venue, starting from wherever the guest is now.
export const directionsUrl = (ev) =>
  `https://www.google.com/maps/dir/?api=1&${new URLSearchParams({ destination: `${ev.venue}, ${ev.address}`, travelmode: "driving" })}`;

// Pick images out of src/assets/images by name, if they exist.
const all = import.meta.glob("./assets/images/**/*.{jpg,jpeg,png,webp,avif}", { eager: true });
const byPath = Object.entries(all).map(([p, m]) => ({ path: p, img: m.default }));
export const findImage = (name) =>
  byPath.find((x) => new RegExp(`/images/${name}\\.[a-z]+$`, "i").test(x.path))?.img;
export const galleryImages = () =>
  byPath.filter((x) => x.path.includes("/images/gallery/")).sort((a, b) => a.path.localeCompare(b.path)).map((x) => x.img);

// Real photos in src/assets/images win; otherwise the free placeholder copies in
// src/assets/images/placeholders (see scripts/fetch-placeholders.mjs) are used.
export const photo = (name) => findImage(name) ?? findImage(`placeholders/${name}`);
export const galleryPhotos = () => {
  const real = galleryImages();
  if (real.length) return real;
  return byPath.filter((x) => x.path.includes("/images/placeholders/gallery/")).sort((a, b) => a.path.localeCompare(b.path)).map((x) => x.img);
};

/** A ready-to-use responsive picture: { src, srcset, width, height, full }, or undefined. */
export async function picture(img, widths = [480, 800, 1200, 1800], quality) {
  if (!img) return undefined;
  const set = await getImage({ src: img, widths, format: "webp", ...(quality ? { quality } : {}) });
  const full = await getImage({ src: img, width: Math.min(1600, img.width), format: "webp" });
  return { src: set.src, srcset: set.srcSet.attribute, width: set.attributes.width, height: set.attributes.height, full: full.src, source: img };
}
