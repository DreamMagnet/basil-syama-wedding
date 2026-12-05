// Story images (1080×1920), downloads and the phone's share sheet.
// Everything is drawn in the guest's own browser: nothing is uploaded anywhere.

const W = 1080, H = 1920;
const SERIF = '"Cormorant Garamond", Georgia, serif';
const SCRIPT = '"Great Vibes", cursive';
const SANS = 'Jost, system-ui, sans-serif';

export const info = () => {
  const d = document.getElementById("shareData")?.dataset ?? {};
  return {
    groom: d.groom ?? "", bride: d.bride ?? "", brideTitle: d.brideTitle ?? "",
    dateShort: d.dateShort ?? "", dateDisplay: d.dateDisplay ?? "", place: d.place ?? "",
    hashtag: d.hashtag ?? "", hero: d.hero ?? "", target: d.target ?? "", slug: d.slug ?? "wedding",
  };
};

const fontsReady = () =>
  Promise.all([
    document.fonts?.load(`400 80px ${SERIF}`), document.fonts?.load(`italic 400 80px ${SERIF}`),
    document.fonts?.load(`400 80px ${SCRIPT}`), document.fonts?.load(`400 40px ${SANS}`),
  ]).catch(() => {});

export const loadImage = (src) =>
  new Promise((ok, fail) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error("image failed to load"));
    img.src = src;
  });

// Draw an image so it fills the box (like object-fit: cover).
function cover(ctx, img, x, y, w, h, focusY = 0.4) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / s, sh = h / s;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = Math.min(img.naturalHeight - sh, Math.max(0, (img.naturalHeight - sh) * focusY));
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

// Letter-spaced, centred text (canvas letterSpacing is not everywhere yet).
function spaced(ctx, text, cx, y, spacing) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = "left";
  chars.forEach((c, i) => { ctx.fillText(c, x, y); x += widths[i] + spacing; });
  ctx.textAlign = "center";
}

// "Dr." small and italic, then the name.
function titledName(ctx, title, name, cx, y, size) {
  if (!title) { ctx.font = `400 ${size}px ${SERIF}`; ctx.fillText(name, cx, y); return; }
  ctx.font = `italic 400 ${size * 0.42}px ${SERIF}`;
  const tw = ctx.measureText(title + " ").width;
  ctx.font = `400 ${size}px ${SERIF}`;
  const nw = ctx.measureText(name).width;
  const x0 = cx - (tw + nw) / 2;
  ctx.textAlign = "left";
  ctx.font = `italic 400 ${size * 0.42}px ${SERIF}`;
  ctx.fillText(title, x0, y - size * 0.32);
  ctx.font = `400 ${size}px ${SERIF}`;
  ctx.fillText(name, x0 + tw, y);
  ctx.textAlign = "center";
}

function heart(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.6, cy - s * 0.2, cx - s * 0.7, cy - s * 1.3, cx, cy - s * 0.45);
  ctx.bezierCurveTo(cx + s * 0.7, cy - s * 1.3, cx + s * 1.6, cy - s * 0.2, cx, cy + s * 0.9);
  ctx.stroke();
}

function rule(ctx, cx, y, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 170, y); ctx.lineTo(cx - 40, y); ctx.moveTo(cx + 40, y); ctx.lineTo(cx + 170, y); ctx.stroke();
  heart(ctx, cx, y, 14);
}

function canvas() {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  return [c, c.getContext("2d")];
}

function backdrop(ctx, img, dark = 0.5) {
  ctx.fillStyle = "#2e2421"; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if ("filter" in ctx) ctx.filter = "blur(36px) saturate(1.1)";
  cover(ctx, img, -60, -60, W + 120, H + 120);
  ctx.restore();
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(30,20,16,${dark})`);
  g.addColorStop(0.55, `rgba(30,20,16,${dark - 0.1})`);
  g.addColorStop(1, `rgba(30,20,16,${dark + 0.2})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

const toBlob = (c, type = "image/jpeg", q = 0.9) =>
  new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("could not make image"))), type, q));

/** A gallery photo in a 9:16 frame with the couple's names, date and hashtag. */
export async function storyFrame(src) {
  const [img] = await Promise.all([loadImage(src), fontsReady()]);
  const t = info();
  const [c, ctx] = canvas();
  backdrop(ctx, img, 0.42);
  ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#fff";

  ctx.font = `400 30px ${SANS}`;
  spaced(ctx, "THE WEDDING OF", W / 2, 300, 9);

  // Photo, printed like a keepsake card
  const pw = 780, ph = 975, px = (W - pw) / 2, py = 350, pad = 22;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  ctx.fillStyle = "#fffaf7"; ctx.fillRect(px - pad, py - pad, pw + pad * 2, ph + pad * 2);
  ctx.restore();
  cover(ctx, img, px, py, pw, ph, 0.35);

  ctx.fillStyle = "#fff";
  ctx.font = `400 104px ${SERIF}`;
  const amp = "&";
  ctx.font = `400 100px ${SCRIPT}`;
  const ampW = ctx.measureText(amp).width;
  ctx.font = `400 104px ${SERIF}`;
  const gW = ctx.measureText(t.groom).width;
  ctx.font = `italic 400 44px ${SERIF}`;
  const tW = t.brideTitle ? ctx.measureText(t.brideTitle + " ").width : 0;
  ctx.font = `400 104px ${SERIF}`;
  const bW = ctx.measureText(t.bride).width;
  const gap = 26, total = gW + gap + ampW + gap + tW + bW;
  let x = W / 2 - total / 2; const y = 1500;
  ctx.textAlign = "left";
  ctx.fillText(t.groom, x, y); x += gW + gap;
  ctx.font = `400 100px ${SCRIPT}`; ctx.fillStyle = "#e3c9b8"; ctx.fillText(amp, x, y); x += ampW + gap;
  ctx.fillStyle = "#fff";
  if (t.brideTitle) { ctx.font = `italic 400 44px ${SERIF}`; ctx.fillText(t.brideTitle, x, y - 36); x += tW; }
  ctx.font = `400 104px ${SERIF}`; ctx.fillText(t.bride, x, y);
  ctx.textAlign = "center";

  rule(ctx, W / 2, 1565, "rgba(255,255,255,.8)");
  ctx.fillStyle = "#fff"; ctx.font = `400 34px ${SANS}`;
  spaced(ctx, t.dateShort, W / 2, 1640, 10);
  if (t.hashtag) { ctx.fillStyle = "#e3c9b8"; ctx.font = `400 30px ${SANS}`; spaced(ctx, t.hashtag, W / 2, 1700, 3); }
  return new File([await toBlob(c)], `${t.slug}-story.jpg`, { type: "image/jpeg" });
}

export const daysLeft = (target) => {
  const ms = new Date(target).getTime() - Date.now();
  return ms > 0 ? Math.floor(ms / 864e5) : ms > -864e5 ? 0 : -1;
};
export const daysText = (target) => {
  const d = daysLeft(target);
  return d > 1 ? [String(d), "days to go"] : d === 1 ? ["1", "day to go"] : d === 0 ? ["Today", "is the day"] : ["Just", "married"];
};

/** "Save the Date" story card with the days left. */
export async function saveTheDate() {
  const t = info();
  const [img] = await Promise.all([loadImage(t.hero), fontsReady()]);
  const [c, ctx] = canvas();
  ctx.fillStyle = "#2e2421"; ctx.fillRect(0, 0, W, H);
  cover(ctx, img, 0, 0, W, H, 0.3);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(30,20,16,.55)"); g.addColorStop(0.4, "rgba(30,20,16,.25)");
  g.addColorStop(0.62, "rgba(30,20,16,.55)"); g.addColorStop(1, "rgba(30,20,16,.85)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // inner keyline
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
  ctx.strokeRect(60, 200, W - 120, H - 400);

  ctx.textAlign = "center"; ctx.fillStyle = "#fff";
  ctx.font = `400 32px ${SANS}`; spaced(ctx, "WE'RE GETTING MARRIED", W / 2, 330, 10);
  if (t.hashtag) { ctx.fillStyle = "#f3e1d6"; ctx.font = `italic 400 44px ${SERIF}`; ctx.fillText(t.hashtag, W / 2, 395); ctx.fillStyle = "#fff"; }
  ctx.font = `400 140px ${SCRIPT}`; ctx.fillStyle = "#f3e1d6"; ctx.fillText("Save the Date", W / 2, 975);
  ctx.fillStyle = "#fff";
  ctx.font = `400 120px ${SERIF}`; ctx.fillText(t.groom, W / 2, 1125);
  ctx.font = `400 80px ${SCRIPT}`; ctx.fillStyle = "#e3c9b8"; ctx.fillText("&", W / 2, 1210);
  ctx.fillStyle = "#fff"; titledName(ctx, t.brideTitle, t.bride, W / 2, 1330, 120);
  rule(ctx, W / 2, 1395, "rgba(255,255,255,.85)");
  ctx.fillStyle = "#fff"; ctx.font = `400 34px ${SANS}`;
  spaced(ctx, t.dateDisplay.toUpperCase(), W / 2, 1470, 6);
  ctx.font = `italic 400 44px ${SERIF}`; ctx.fillText(t.place, W / 2, 1530);

  // countdown pill
  const [n, label] = daysText(t.target);
  ctx.font = `500 64px ${SERIF}`; const nW = ctx.measureText(n).width;
  ctx.font = `400 28px ${SANS}`; const lW = ctx.measureText(label.toUpperCase()).width + 4 * label.length;
  const bw = nW + lW + 110, bh = 100, bx = (W - bw) / 2, by = 1575;
  ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, 50) : ctx.rect(bx, by, bw, bh); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.textAlign = "left";
  ctx.font = `500 64px ${SERIF}`; ctx.fillText(n, bx + 45, by + 72);
  ctx.font = `400 28px ${SANS}`; ctx.textAlign = "center";
  spaced(ctx, label.toUpperCase(), bx + 45 + nW + 20 + lW / 2, by + 62, 4);

  return new File([await toBlob(c)], `${t.slug}-save-the-date.jpg`, { type: "image/jpeg" });
}

/** The photo itself as a JPEG (WebP is awkward in many phone galleries). */
export async function photoFile(src, name) {
  const img = await loadImage(src);
  const c = document.createElement("canvas");
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext("2d").drawImage(img, 0, 0);
  return new File([await toBlob(c, "image/jpeg", 0.92)], name, { type: "image/jpeg" });
}

export function download(file) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url; a.download = file.name; a.rel = "noopener";
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Open the phone's share sheet with the file; on computers, save it instead. Returns "shared" | "saved" | "cancelled". */
export async function shareFile(file) {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch (e) {
      if (e?.name === "AbortError") return "cancelled";
    }
  }
  download(file);
  return "saved";
}

let toastTimer;
export function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), 3800);
}
