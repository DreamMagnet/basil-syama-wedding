const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
root.classList.add("js");

/* Opening envelope */
const opener = document.getElementById("opener");
const openBtn = document.getElementById("openBtn");
if (opener && openBtn) {
  if (sessionStorage.getItem("opened")) {
    opener.remove();
  } else {
    root.classList.add("locked");
    openBtn.focus({ preventScroll: true });
    openBtn.addEventListener("click", () => {
      sessionStorage.setItem("opened", "1");
      opener.classList.add("is-open");
      root.classList.remove("locked");
      setTimeout(() => opener.remove(), reduce ? 0 : 1600);
    });
  }
}

/* Reveal on scroll */
const els = document.querySelectorAll(".reveal");
if (reduce || !("IntersectionObserver" in window)) {
  els.forEach((el) => el.classList.add("in"));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  els.forEach((el) => io.observe(el));
}

/* Nav: solid after scrolling past the top; menu button on small screens */
const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const onScroll = () => nav?.classList.toggle("nav--solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();
const setMenu = (open) => {
  nav?.classList.toggle("nav--menu", open);
  navToggle?.setAttribute("aria-expanded", String(open));
};
navToggle?.addEventListener("click", () => setMenu(!nav.classList.contains("nav--menu")));
// Close the menu first, then scroll; if a browser drops the smooth scroll, jump there.
nav?.querySelectorAll(".nav__links a").forEach((a) => a.addEventListener("click", (e) => {
  const target = document.querySelector(a.getAttribute("href"));
  if (!target || !nav.classList.contains("nav--menu")) return;
  e.preventDefault();
  setMenu(false);
  const y = () => Math.max(0, target.getBoundingClientRect().top + scrollY - (nav?.offsetHeight ?? 0));
  requestAnimationFrame(() => {
    window.scrollTo({ top: y(), behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", a.getAttribute("href"));
    setTimeout(() => { if (Math.abs(target.getBoundingClientRect().top - (nav?.offsetHeight ?? 0)) > 80) window.scrollTo(0, y()); }, 900);
  });
}));
addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

/* Countdown */
const cd = document.getElementById("countdown");
if (cd) {
  const target = new Date(cd.dataset.target).getTime();
  const units = Object.fromEntries([...cd.querySelectorAll("[data-u]")].map((s) => [s.dataset.u, s]));
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    units.d.textContent = d; units.h.textContent = pad(h);
    units.m.textContent = pad(m); units.s.textContent = pad(s);
    if (target - Date.now() <= 0) { cd.classList.add("cd--done"); clearInterval(t); }
  };
  const t = setInterval(tick, 1000);
  tick();
}

/* Gallery viewer: soft blurred pop-up, swipe sideways to move, swipe down to close,
   double-tap to send love, and Save / Instagram Story / WhatsApp Status buttons. */
const lb = document.getElementById("lightbox");
if (lb) {
  const items = [...document.querySelectorAll("[data-full]")];
  const img = lb.querySelector(".lb__img");
  const bg = lb.querySelector(".lb__bg");
  const fig = lb.querySelector(".lb__fig");
  const count = lb.querySelector(".lb__count");
  const likeBtn = lb.querySelector('[data-act="like"]');
  const burst = lb.querySelector(".lb__burst");
  const stories = new Map(); // index -> Promise<File>, made ahead so sharing is instant
  let at = 0, opener = null, busy = false;

  const store = (() => { try { return JSON.parse(localStorage.getItem("liked") || "[]"); } catch { return []; } })();
  const liked = new Set(store);
  const saveLikes = () => { try { localStorage.setItem("liked", JSON.stringify([...liked])); } catch {} };
  const paintLikes = () => {
    items.forEach((a, i) => a.classList.toggle("is-liked", liked.has(i)));
    likeBtn?.setAttribute("aria-pressed", String(liked.has(at)));
  };

  const story = (i) => {
    if (!stories.has(i)) stories.set(i, import("./share.js").then((m) => m.storyFrame(items[i].getAttribute("href"))).catch((e) => { stories.delete(i); throw e; }));
    return stories.get(i);
  };

  const show = (i, dir = 0) => {
    at = (i + items.length) % items.length;
    const src = items[at].getAttribute("href");
    img.classList.remove("is-in", "from-left", "from-right");
    if (dir) img.classList.add(dir > 0 ? "from-right" : "from-left");
    img.src = src; bg.src = src;
    img.alt = items[at].querySelector("img")?.alt ?? "";
    count.textContent = `${at + 1} / ${items.length}`;
    requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add("is-in")));
    paintLikes();
    story(at).catch(() => {});
  };

  const behind = [...document.querySelectorAll("body > header, body > main, body > footer")];
  const open = (i, from) => {
    opener = from;
    lb.hidden = false; root.classList.add("locked");
    behind.forEach((el) => (el.inert = true));
    show(i);
    requestAnimationFrame(() => lb.classList.add("is-open"));
    lb.querySelector(".lb__close").focus({ preventScroll: true });
  };
  const close = () => {
    if (lb.hidden) return;
    lb.classList.remove("is-open");
    root.classList.remove("locked");
    behind.forEach((el) => (el.inert = false));
    setTimeout(() => { lb.hidden = true; img.src = ""; bg.src = ""; fig.style.transform = ""; lb.style.removeProperty("--drag"); }, reduce ? 0 : 320);
    opener?.focus({ preventScroll: true });
  };

  const love = () => {
    liked.add(at); saveLikes(); paintLikes();
    burst.classList.remove("go"); void burst.offsetWidth; burst.classList.add("go");
  };

  items.forEach((a, i) => a.addEventListener("click", (e) => { e.preventDefault(); open(i, a); }));
  lb.querySelector(".lb__close").addEventListener("click", close);
  lb.querySelector(".lb__prev").addEventListener("click", () => show(at - 1, -1));
  lb.querySelector(".lb__next").addEventListener("click", () => show(at + 1, 1));
  lb.addEventListener("click", (e) => (e.target === lb || e.target.classList.contains("lb__stage")) && close());
  img.addEventListener("dblclick", love);
  likeBtn?.addEventListener("click", () => {
    if (liked.has(at)) { liked.delete(at); saveLikes(); paintLikes(); } else love();
  });

  // Touch: swipe sideways = next/previous, swipe down = close, double-tap = love
  let x0 = 0, y0 = 0, dx = 0, dy = 0, tracking = false, lastTap = 0;
  fig.addEventListener("touchstart", (e) => {
    if (e.touches.length > 1) return;
    tracking = true; dx = dy = 0;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    fig.style.transition = "none";
  }, { passive: true });
  fig.addEventListener("touchmove", (e) => {
    if (!tracking || e.touches.length > 1) return;
    dx = e.touches[0].clientX - x0; dy = e.touches[0].clientY - y0;
    if (dy > 0 && Math.abs(dy) > Math.abs(dx)) {
      fig.style.transform = `translateY(${dy}px) scale(${Math.max(0.85, 1 - dy / 1500)})`;
      lb.style.setProperty("--drag", String(Math.min(1, dy / 300)));
    } else {
      fig.style.transform = `translateX(${dx}px)`;
    }
  }, { passive: true });
  fig.addEventListener("touchend", () => {
    if (!tracking) return;
    tracking = false;
    fig.style.transition = ""; fig.style.transform = ""; lb.style.removeProperty("--drag");
    if (dy > 110 && Math.abs(dy) > Math.abs(dx)) return close();
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) return show(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const now = Date.now();
      if (now - lastTap < 320) { love(); lastTap = 0; } else lastTap = now;
    }
  });

  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Tab") { // keep keyboard focus inside the viewer
      const f = [...lb.querySelectorAll("button")].filter((b) => b.offsetParent !== null);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(at + 1, 1);
    if (e.key === "ArrowLeft") show(at - 1, -1);
  });

  // Save / Instagram Story / WhatsApp Status
  const hints = {
    insta: "Saved. Open Instagram, tap + then Story, and pick this photo.",
    wa: "Saved. Open WhatsApp, go to Updates, tap + on Status and pick this photo.",
  };
  lb.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", async () => {
    const act = b.dataset.act;
    if (act === "like" || busy) return;
    busy = true; b.classList.add("is-busy");
    try {
      const m = await import("./share.js");
      if (act === "save") {
        const n = String(at + 1).padStart(2, "0");
        m.download(await m.photoFile(items[at].getAttribute("href"), `${m.info().slug}-${n}.jpg`));
        m.toast("Photo saved.");
      } else {
        const res = await m.shareFile(await story(at));
        if (res === "saved") m.toast(hints[act]);
      }
    } catch {
      (await import("./share.js")).toast("Sorry, that didn't work. Please try again.");
    } finally {
      busy = false; b.classList.remove("is-busy");
    }
  }));
  paintLikes();
}

/* Save the Date card: live days count, share to story or save */
const std = document.getElementById("saveDate");
if (std) {
  let file;
  const make = () => (file ??= import("./share.js").then((m) => m.saveTheDate()).catch((e) => { file = undefined; throw e; }));
  import("./share.js").then((m) => {
    const [n, label] = m.daysText(m.info().target);
    std.querySelector(".std__n").textContent = n;
    std.querySelector(".std__l").textContent = label;
  });
  if ("IntersectionObserver" in window) {
    const io2 = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { make().catch(() => {}); io2.disconnect(); } }, { rootMargin: "300px" });
    io2.observe(std);
  }
  std.querySelectorAll("[data-std]").forEach((b) => b.addEventListener("click", async () => {
    b.classList.add("is-busy");
    try {
      const m = await import("./share.js");
      const f = await make();
      if (b.dataset.std === "save") { m.download(f); m.toast("Save the Date card saved."); }
      else if ((await m.shareFile(f)) === "saved") m.toast("Saved. Add it to your Instagram or WhatsApp story from your photos.");
    } catch {
      (await import("./share.js")).toast("Sorry, that didn't work. Please try again.");
    } finally { b.classList.remove("is-busy"); }
  }));
}

/* WhatsApp share: always share the address the guest is actually on */
const wa = document.getElementById("shareWa");
if (wa) {
  const here = location.protocol === "https:" && !/claude|localhost|127\.0\.0\.1/.test(location.hostname)
    ? location.origin + "/"
    : wa.dataset.fallbackUrl;
  wa.href = "https://api.whatsapp.com/send?text=" + encodeURIComponent(wa.dataset.msg + here);
}
