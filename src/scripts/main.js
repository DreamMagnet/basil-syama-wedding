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

/* Nav background after scrolling */
const nav = document.getElementById("nav");
const onScroll = () => nav?.classList.toggle("nav--solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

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

/* Gallery lightbox */
const lb = document.getElementById("lightbox");
if (lb) {
  const img = lb.querySelector("img");
  const close = () => { lb.hidden = true; img.src = ""; };
  document.querySelectorAll("[data-full]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      img.src = a.getAttribute("href");
      img.alt = a.querySelector("img")?.alt ?? "";
      lb.hidden = false;
    })
  );
  lb.addEventListener("click", close);
  addEventListener("keydown", (e) => e.key === "Escape" && close());
}

/* Openable hero card: tap anywhere on it, or use the buttons (keyboard / screen readers) */
const card = document.getElementById("card3d");
if (card) {
  const inside = document.getElementById("cardInside");
  const toggle = document.getElementById("cardToggle");
  const closeBtn = document.getElementById("cardClose");
  const focusables = inside ? [...inside.querySelectorAll("a, button")] : [];
  const set = (open, fromKeyboard) => {
    card.classList.toggle("is-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
    inside?.setAttribute("aria-hidden", String(!open));
    focusables.forEach((el) => (el.tabIndex = open ? 0 : -1));
    if (fromKeyboard) (open ? focusables[0] : toggle)?.focus({ preventScroll: true });
  };
  card.addEventListener("click", (e) => {
    if (e.target.closest("a")) return; // let "View Event Details" work
    if (e.target.closest("button")) return; // buttons handle themselves
    set(!card.classList.contains("is-open"), false);
  });
  toggle?.addEventListener("click", (e) => set(true, e.detail === 0));
  closeBtn?.addEventListener("click", (e) => set(false, e.detail === 0));
}

/* WhatsApp share: always share the address the guest is actually on */
const wa = document.getElementById("shareWa");
if (wa) {
  const here = location.protocol === "https:" && !/claude|localhost|127\.0\.0\.1/.test(location.hostname)
    ? location.origin + "/"
    : wa.dataset.fallbackUrl;
  wa.href = "https://api.whatsapp.com/send?text=" + encodeURIComponent(wa.dataset.msg + here);
}
