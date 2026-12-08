/* Case page: sticky contents, source drawer, reading progress. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- contents highlighting ---------- */
  const links = $$(".docbar__link");
  const slides = $$("[data-slide]");
  const counter = $("#tocNow");

  if (links.length && slides.length && "IntersectionObserver" in window) {
    const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const id = visible.target.id;
        links.forEach((a) => a.classList.remove("is-active"));
        const active = byId.get(id);
        if (active) {
          active.classList.add("is-active");
          const toc = active.closest(".docbar__toc");
          if (toc) {
            const tr = toc.getBoundingClientRect();
            const ar = active.getBoundingClientRect();
            const left = toc.scrollLeft + (ar.left - tr.left) - (toc.clientWidth - active.clientWidth) / 2;
            toc.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
          }
        }
        if (counter) counter.textContent = String(visible.target.dataset.slide).padStart(2, "0");
      },
      { rootMargin: "-90px 0px -55% 0px", threshold: [0.05, 0.35, 0.7] }
    );
    slides.forEach((s) => io.observe(s));
  }

  /* ---------- drawer ---------- */
  const drawer = $("#drawer");
  const frame = $("#drawerFrame");
  const title = $("#drawerTitle");
  const openLink = $("#drawerOpen");
  let lastFocus = null;

  function openDrawer(src, label) {
    if (!drawer || !frame) return;
    lastFocus = document.activeElement;
    if (frame.getAttribute("src") !== src) frame.setAttribute("src", src);
    if (title) title.textContent = label || "Документ";
    if (openLink) openLink.setAttribute("href", src);
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    const close = $("#drawerClose");
    if (close) close.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
    window.setTimeout(() => {
      if (frame && !drawer.classList.contains("is-open")) frame.setAttribute("src", "about:blank");
    }, 500);
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  }

  $$("[data-src]").forEach((btn) => {
    btn.addEventListener("click", () => openDrawer(btn.dataset.src, btn.dataset.title || btn.textContent.trim()));
  });
  $$("[data-drawer-close]").forEach((el) => el.addEventListener("click", closeDrawer));
  const closeBtn = $("#drawerClose");
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer && drawer.classList.contains("is-open")) closeDrawer();
  });

  /* ---------- reveal slides ---------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            reveal.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
    );
    $$(".slide, .shot, .case-out__grid").forEach((el) => reveal.observe(el));
  }
})();
