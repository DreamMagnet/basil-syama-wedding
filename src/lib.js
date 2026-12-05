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

// Pick images out of src/assets/images by name, if they exist.
const all = import.meta.glob("./assets/images/**/*.{jpg,jpeg,png,webp,avif}", { eager: true });
const byPath = Object.entries(all).map(([p, m]) => ({ path: p, img: m.default }));
export const findImage = (name) =>
  byPath.find((x) => new RegExp(`/images/${name}\\.[a-z]+$`, "i").test(x.path))?.img;
export const galleryImages = () =>
  byPath.filter((x) => x.path.includes("/images/gallery/")).sort((a, b) => a.path.localeCompare(b.path)).map((x) => x.img);

// Placeholder photo on Unsplash (downloaded and optimised at build time, so guests
// never load anything from another website).
export const unsplashUrl = (id) => `https://images.unsplash.com/${id}?w=2400&q=85&fm=jpg&fit=max`;

/**
 * Turn a local image (or a placeholder id) into a ready-to-use responsive picture:
 * { src, srcset, width, height, full }. Returns undefined when there is no image,
 * or the placeholder could not be downloaded (the section then shows without it).
 */
export async function picture(local, placeholderId, widths = [480, 800, 1200, 1800]) {
  const src = local ?? (placeholderId ? unsplashUrl(placeholderId) : undefined);
  if (!src) return undefined;
  try {
    const opts = typeof src === "string" ? { src, inferSize: true } : { src };
    const img = await getImage({ ...opts, widths, format: "webp" });
    const full = await getImage({ ...opts, width: 1600, format: "webp" });
    return { src: img.src, srcset: img.srcSet.attribute, width: img.attributes.width, height: img.attributes.height, full: full.src, source: src };
  } catch (e) {
    console.warn(`[photos] could not load ${typeof src === "string" ? src : "local image"}: ${e.message}`);
    return undefined;
  }
}
