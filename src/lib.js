// Small helpers shared by the page and the calendar file.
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
