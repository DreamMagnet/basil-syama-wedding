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
nav?.querySelectorAll(".nav__links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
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

/* Gallery lightbox: tap a photo, then arrows, swipe or keys to move */
const lb = document.getElementById("lightbox");
if (lb) {
  const img = lb.querySelector("img");
  const items = [...document.querySelectorAll("[data-full]")];
  let at = 0, opener = null, x0 = null;
  const show = (i) => {
    at = (i + items.length) % items.length;
    img.src = items[at].getAttribute("href");
    img.alt = items[at].querySelector("img")?.alt ?? "";
  };
  const close = () => { if (lb.hidden) return; lb.hidden = true; img.src = ""; root.classList.remove("locked"); opener?.focus({ preventScroll: true }); };
  items.forEach((a, i) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      opener = a; show(i);
      lb.hidden = false; root.classList.add("locked");
      lb.querySelector(".lightbox__close").focus({ preventScroll: true });
    })
  );
  lb.querySelector(".lightbox__close").addEventListener("click", close);
  lb.querySelector(".lightbox__prev").addEventListener("click", (e) => { e.stopPropagation(); show(at - 1); });
  lb.querySelector(".lightbox__next").addEventListener("click", (e) => { e.stopPropagation(); show(at + 1); });
  lb.addEventListener("click", (e) => e.target === lb && close());
  lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(at + 1);
    if (e.key === "ArrowLeft") show(at - 1);
  });
}

/* WhatsApp share: always share the address the guest is actually on */
const wa = document.getElementById("shareWa");
if (wa) {
  const here = location.protocol === "https:" && !/claude|localhost|127\.0\.0\.1/.test(location.hostname)
    ? location.origin + "/"
    : wa.dataset.fallbackUrl;
  wa.href = "https://api.whatsapp.com/send?text=" + encodeURIComponent(wa.dataset.msg + here);
}
