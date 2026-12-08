/* ============================================================
   TINO — main script
   Vanilla JS. No dependencies. Content comes from content.js.
   ============================================================ */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const CV = window.CV || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (value) =>
    String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------
     RENDER
     --------------------------------------------------------- */
  function renderSite() {
    const site = CV.site || {};
    $$("[data-site-brand]").forEach((el) => (el.textContent = site.brand || "TINO"));
    $$("[data-site-availability]").forEach((el) => (el.textContent = site.availability || ""));
    $$("[data-site-role]").forEach((el) => (el.textContent = site.role || ""));
    $$("[data-site-location]").forEach((el) => (el.textContent = site.location || ""));
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
    const resume = $("#resumeLink");
    if (resume && site.resumeUrl) resume.setAttribute("href", site.resumeUrl);
    document.title = `${site.name || "Константин Усанов"} — ${site.role || "Portfolio"}`;
  }

  function renderHero() {
    const hero = CV.hero || {};
    const eyebrow = $("#heroEyebrow");
    if (eyebrow) eyebrow.textContent = hero.eyebrow || "";

    const title = $("#heroTitle");
    if (title) {
      title.innerHTML = (hero.lines || [])
        .map((line, i) =>
          `<span class="line${line.italic ? " italic" : ""}" style="--i:${i}"><span>${esc(line.text)}</span></span>`
        )
        .join("");
    }

    const lead = $("#heroLead");
    if (lead) lead.textContent = hero.lead || "";
    const note = $("#heroNote");
    if (note) note.textContent = hero.note || "";

    const stats = $("#heroStats");
    if (stats) {
      stats.innerHTML = (hero.stats || [])
        .map(
          (s) =>
            `<li><strong data-count="${esc(s.value)}">${esc(s.value)}</strong><span>${esc(s.label)}</span></li>`
        )
        .join("");
    }

    const socials = $("#socials");
    if (socials) {
      socials.innerHTML = (CV.socials || [])
        .map(
          (s) =>
            `<li><a href="${esc(s.url)}"${/^https?:/.test(s.url) ? ' target="_blank" rel="noopener"' : ""} data-cursor="link"><b>${esc(s.label)}</b><span>${esc(s.handle)}</span></a></li>`
        )
        .join("");
    }

    const contactSocials = $("#contactSocials");
    if (contactSocials) {
      contactSocials.innerHTML = (CV.socials || [])
        .map((s) => `<a href="${esc(s.url)}"${/^https?:/.test(s.url) ? ' target="_blank" rel="noopener"' : ""}>${esc(s.label)} ↗</a>`)
        .join("");
    }
    const menuSocials = $("#menuSocials");
    if (menuSocials) {
      menuSocials.innerHTML = (CV.socials || [])
        .map((s) => `<a href="${esc(s.url)}"${/^https?:/.test(s.url) ? ' target="_blank" rel="noopener"' : ""}>${esc(s.handle)}</a>`)
        .join("");
    }

    const contactMail = $("#contactMail");
    if (contactMail && CV.contact) {
      contactMail.setAttribute("href", `mailto:${CV.contact.email}`);
      const text = $(".contact__mailText", contactMail);
      if (text) text.textContent = CV.contact.email;
    }
  }

  function renderAbout() {
    const about = CV.about || {};
    const title = $("#aboutTitle");
    if (title) title.textContent = about.title || "";
    const text = $("#aboutText");
    if (text) text.innerHTML = (about.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join("");
    const facts = $("#aboutFacts");
    if (facts) {
      facts.innerHTML = (about.facts || [])
        .map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`)
        .join("");
    }

    const skills = CV.skills || {};
    const skillsBox = $("#skills");
    if (skillsBox) {
      skillsBox.innerHTML = (skills.groups || [])
        .map(
          (g, i) =>
            `<div class="skills__row" data-reveal style="--d:${i}">
               <span class="skills__label">${esc(g.label)}</span>
               <div class="skills__items">${g.items.map((it) => `<span>${esc(it)}</span>`).join("")}</div>
             </div>`
        )
        .join("");
    }
  }

  function renderExperience() {
    const exp = CV.experience || {};
    const box = $("#timeline");
    if (!box) return;
    box.innerHTML = (exp.items || [])
      .map(
        (item, i) =>
          `<article class="exp" data-reveal style="--d:${i}">
             <div class="exp__period">${esc(item.period)}</div>
             <div class="exp__main">
               <h3 class="exp__role">${esc(item.role)}</h3>
               <p class="exp__company">${esc(item.company)}${item.place ? ` <em>· ${esc(item.place)}</em>` : ""}</p>
               <p class="exp__summary">${esc(item.summary)}</p>
               <div class="exp__stack">${(item.stack || []).map((s) => `<span>${esc(s)}</span>`).join("")}</div>
             </div>
             <div class="exp__place">${esc(item.place || "")}</div>
           </article>`
      )
      .join("");
  }

  function renderCases() {
    const data = CV.cases || {};
    const box = $("#casesList");
    const intro = $("#casesIntro");
    if (intro) intro.textContent = data.intro || "";
    if (!box) return;

    box.innerHTML = (data.items || [])
      .map((item, i) => {
        const id = `case-panel-${i}`;
        const extra = [];
        if (item.links && item.links.extra && item.links.extra !== "#") {
          extra.push({ href: item.links.extra, label: "Подробнее" });
        }
        if (item.links && item.links.materials && item.links.materials !== "#") {
          extra.push({ href: item.links.materials, label: "Материалы" });
        }
        const extraLinks = extra
          .map(
            (l) =>
              `<a class="case__link case__link--ghost" href="${esc(l.href)}" target="_blank" rel="noopener"><span>${esc(l.label)}</span><span>↗</span></a>`
          )
          .join("");
        return `<article class="case" data-case="${esc(item.slug)}">
          <button class="case__head" type="button" aria-expanded="false" aria-controls="${id}">
            <span class="case__num">${esc(item.num)}</span>
            <span class="case__title">${esc(item.title)}</span>
            <span class="case__tags">${(item.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</span>
            <span class="case__toggle" aria-hidden="true">+</span>
          </button>
          <div class="case__body" id="${id}" role="region" aria-label="${esc(item.title)}">
            <div class="case__clip">
              <div class="case__panel">
                <button class="case__media" type="button" data-zoom data-src="${esc(item.cover)}" data-alt="${esc(item.coverAlt || item.title)}" data-cursor="view" aria-label="Открыть изображение кейса">
                  <img src="${esc(item.cover)}" alt="${esc(item.coverAlt || item.title)}" loading="lazy" />
                  <span class="case__zoom">Открыть <b>⤢</b></span>
                </button>
                <div class="case__info">
                  <p class="case__lead">${esc(item.lead)}</p>
                  <div class="case__meta">
                    <span>Год <b>${esc(item.year)}</b></span>
                    <span>Роль <b>${esc(item.role)}</b></span>
                    <span>Тип <b>${esc(item.kind)}</b></span>
                  </div>
                  <div class="case__metrics">
                    ${(item.metrics || []).map((m) => `<div><strong>${esc(m.value)}</strong><span>${esc(m.label)}</span></div>`).join("")}
                  </div>
                  <div class="case__actions">
                    <a class="case__link" href="${esc(item.links && item.links.article ? item.links.article : `case.html?slug=${item.slug}`)}"><span>Читать кейс</span><span>↗</span></a>
                    ${extraLinks}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderContact() {
    const contact = CV.contact || {};
    const title = $("#contactTitle");
    if (title) title.textContent = contact.title || "";
    const lines = $("#contactLines");
    if (lines) lines.innerHTML = (contact.lines || []).map((l) => `<span>${esc(l)}</span>`).join("");
  }

  function renderMarquee() {
    const track = $("#marqueeTrack");
    if (!track) return;
    const words = ["Discovery", "CustDev", "JTBD", "CJM", "Финмодель", "Сценарии", "Метрики", "Результат"];
    const group = `<div class="marquee__group">${words.map((w) => `<span>${esc(w)}</span><i>·</i>`).join("")}</div>`;
    track.innerHTML = group + group;
  }

  /* ---------------------------------------------------------
     LOADER
     --------------------------------------------------------- */
  function initLoader() {
    const loader = $("#loader");
    const body = document.body;
    const count = $("#loaderCount");
    const bar = $("#loaderBar");
    if (!loader) {
      body.classList.remove("is-loading");
      $$("#heroTitle .line").forEach((line) => line.classList.add("is-in"));
      return;
    }

    const finish = () => {
      loader.classList.add("is-done");
      body.classList.remove("is-loading");
      window.setTimeout(() => loader.remove(), 1200);
      window.setTimeout(() => {
        $$("#heroTitle .line").forEach((line) => line.classList.add("is-in"));
      }, reduceMotion ? 0 : 260);
    };

    if (reduceMotion) {
      if (count) count.textContent = "100";
      if (bar) bar.style.width = "100%";
      window.setTimeout(finish, 60);
      return;
    }

    let value = 0;
    const started = performance.now();
    const duration = 950;
    const tick = (now) => {
      const p = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      value = Math.round(eased * 100);
      if (count) count.textContent = String(value).padStart(2, "0");
      if (bar) bar.style.width = value + "%";
      if (p < 1) requestAnimationFrame(tick);
      else window.setTimeout(finish, 140);
    };
    requestAnimationFrame(tick);
    window.setTimeout(() => {
      if (!loader.classList.contains("is-done")) finish();
    }, 2200);
  }

  /* ---------------------------------------------------------
     REVEAL / COUNTERS / PROGRESS / NAV
     --------------------------------------------------------- */
  function initReveal() {
    const items = $$("[data-reveal]");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
    window.setTimeout(() => items.forEach((el) => el.classList.add("is-in")), 4000);
  }

  function initCounters() {
    const nodes = $$("[data-count]");
    nodes.forEach((el) => { el.textContent = el.dataset.count; });
  }

  function initProgress() {
    const bar = $("#progressBar");
    if (!bar) return;
    let raf = null;
    const update = () => {
      raf = null;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, window.scrollY / h) : 0;
      bar.style.transform = `scaleX(${p})`;
    };
    window.addEventListener("scroll", () => {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  function initNav() {
    const nav = $("#nav");
    if (!nav) return;
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const y = window.scrollY;
      nav.classList.toggle("is-scrolled", y > 20);
      lastY = y;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    const links = $$("[data-nav]");
    const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    if ("IntersectionObserver" in window && sections.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      sections.forEach((s) => io.observe(s));
    }
  }

  /* ---------------------------------------------------------
     CURSOR / MAGNETIC / TILT
     --------------------------------------------------------- */
  function initCursor() {
    if (!finePointer || reduceMotion) return;
    const cursor = $("#cursor");
    if (!cursor) return;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let visible = false;

    const render = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      cursor.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(render);
    };
    document.addEventListener("pointermove", (e) => {
      x = e.clientX;
      y = e.clientY;
      if (!visible) {
        visible = true;
        document.body.classList.add("cursor-ready");
        rx = x; ry = y;
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => {
      document.body.classList.remove("cursor-ready");
      visible = false;
    });
    document.addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    document.addEventListener("pointerup", () => cursor.classList.remove("is-down"));

    const hoverables = "a, button, [data-cursor]";
    document.addEventListener("pointerover", (e) => {
      const target = e.target.closest(hoverables);
      if (!target) return;
      cursor.classList.add("is-link");
      if (target.matches("[data-cursor='view'], .case__media, .case-figure button")) cursor.classList.add("is-view");
    });
    document.addEventListener("pointerout", (e) => {
      const target = e.target.closest(hoverables);
      if (!target) return;
      cursor.classList.remove("is-link", "is-view");
    });
    requestAnimationFrame(render);
  }

  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    $$("[data-magnetic]").forEach((el) => {
      const strength = 0.22;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.setProperty("--tx", `${dx * strength}px`);
        el.style.setProperty("--ty", `${dy * strength}px`);
        el.style.setProperty("--s", "1.02");
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--tx", "0px");
        el.style.setProperty("--ty", "0px");
        el.style.setProperty("--s", "1");
      });
    });
  }

  function initTilt() {
    if (!finePointer || reduceMotion) return;
    const wrap = $(".hero__media");
    const frame = $(".portrait__frame");
    if (!wrap || !frame) return;
    wrap.addEventListener("pointermove", (e) => {
      const r = wrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 8}deg) translateZ(0)`;
    });
    wrap.addEventListener("pointerleave", () => {
      frame.style.transform = "";
    });
  }

  function initPortrait() {
    const img = $(".portrait__img");
    if (!img) return;
    const ok = () => img.classList.add("is-loaded");
    const fail = () => img.classList.add("is-missing");
    if (img.complete) {
      if (img.naturalWidth > 0) ok();
      else fail();
    } else {
      img.addEventListener("load", ok, { once: true });
      img.addEventListener("error", fail, { once: true });
    }
  }

  /* ---------------------------------------------------------
     ACCORDION
     --------------------------------------------------------- */
  function initCases() {
    const cases = $$(".case");
    if (!cases.length) return;
    cases.forEach((card) => {
      const head = $(".case__head", card);
      if (!head) return;
      const toggle = (e) => {
        if (e && e.target && e.target.closest("a")) return;
        const isOpen = card.classList.contains("is-open");
        cases.forEach((other) => {
          if (other !== card) {
            other.classList.remove("is-open");
            const h = $(".case__head", other);
            if (h) h.setAttribute("aria-expanded", "false");
          }
        });
        card.classList.toggle("is-open", !isOpen);
        head.setAttribute("aria-expanded", String(!isOpen));
        if (!isOpen) {
          window.setTimeout(() => {
            const rect = head.getBoundingClientRect();
            if (rect.top < 70 || rect.bottom > window.innerHeight) {
              window.scrollTo({ top: window.scrollY + rect.top - 100, behavior: "smooth" });
            }
          }, 420);
        }
      };
      head.addEventListener("click", toggle);
      head.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(e); }
      });
    });
    const first = cases[0];
    first.classList.add("is-open");
    const firstHead = $(".case__head", first);
    if (firstHead) firstHead.setAttribute("aria-expanded", "true");
  }

  /* ---------------------------------------------------------
     LIGHTBOX (FLIP zoom)
     --------------------------------------------------------- */
  function initLightbox() {
    const light = $("#lightbox");
    const img = $("#lightboxImg");
    const closeBtn = $("#lightboxClose");
    if (!light || !img) return;
    let lastTrigger = null;
    let opened = false;

    const fit = (ratio) => {
      const maxW = Math.min(window.innerWidth * 0.9, 1280);
      const maxH = window.innerHeight * 0.84;
      let w = maxW;
      let h = w / ratio;
      if (h > maxH) { h = maxH; w = h * ratio; }
      return { w, h, left: (window.innerWidth - w) / 2, top: (window.innerHeight - h) / 2 };
    };

    const open = (trigger, src, alt) => {
      lastTrigger = trigger;
      const ratioSource = trigger.querySelector("img");
      const ratio = ratioSource && ratioSource.naturalWidth ? ratioSource.naturalWidth / ratioSource.naturalHeight : 16 / 10;
      const box = fit(ratio);
      img.src = src;
      img.alt = alt || "";
      img.style.width = box.w + "px";
      img.style.height = box.h + "px";
      img.style.left = box.left + "px";
      img.style.top = box.top + "px";

      light.classList.add("is-open");
      light.setAttribute("aria-hidden", "false");
      document.body.classList.add("lightbox-open");
      opened = true;

      const start = trigger.getBoundingClientRect();
      const scale = start.width / box.w;
      const dx = start.left - box.left;
      const dy = start.top - box.top;
      img.style.transition = "none";
      img.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
      img.style.opacity = "0.4";
      requestAnimationFrame(() => {
        img.style.transition = "transform .85s cubic-bezier(.22,1,.36,1), opacity .4s ease";
        img.style.transform = "none";
        img.style.opacity = "1";
      });
    };

    const close = () => {
      if (!opened) return;
      opened = false;
      const finish = () => {
        light.classList.remove("is-open");
        light.setAttribute("aria-hidden", "true");
        document.body.classList.remove("lightbox-open");
        img.style.transform = "";
        img.style.opacity = "";
        img.style.transition = "";
      };
      if (lastTrigger && document.body.contains(lastTrigger)) {
        const start = lastTrigger.getBoundingClientRect();
        const w = parseFloat(img.style.width) || img.width;
        const scale = start.width / w;
        const dx = start.left - parseFloat(img.style.left || 0);
        const dy = start.top - parseFloat(img.style.top || 0);
        img.style.transition = "transform .7s cubic-bezier(.65,.05,.36,1), opacity .45s ease";
        img.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
        img.style.opacity = "0.2";
        window.setTimeout(finish, 680);
      } else {
        finish();
      }
    };

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-zoom]");
      if (trigger) {
        e.preventDefault();
        e.stopPropagation();
        open(trigger, trigger.dataset.src || trigger.querySelector("img")?.src, trigger.dataset.alt);
        return;
      }
      if (e.target === light) close();
    });
    closeBtn?.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && opened) close();
    });
  }

  /* ---------------------------------------------------------
     MOBILE MENU
     --------------------------------------------------------- */
  function initMenu() {
    const burger = $("#burger");
    const menu = $("#menu");
    const closeBtn = $("#menuClose");
    if (!burger || !menu) return;
    $$(".menu__links a", menu).forEach((a, i) => a.style.setProperty("--i", i));

    const setOpen = (open) => {
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      burger.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
    };
    burger.addEventListener("click", () => setOpen(!menu.classList.contains("is-open")));
    closeBtn?.addEventListener("click", () => setOpen(false));
    $$(".menu__links a", menu).forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute("href"));
        setOpen(false);
        window.setTimeout(() => {
          if (target) window.scrollTo({ top: target.offsetTop - 60, behavior: "smooth" });
        }, 420);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setOpen(false);
    });
  }

  /* ---------------------------------------------------------
     PAGE TRANSITION
     --------------------------------------------------------- */
  function initTransition() {
    const overlay = $("#transition");
    if (!overlay) return;
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (link.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.origin !== window.location.origin) return;
      if (reduceMotion) return;
      const url = new URL(href, window.location.href);
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      e.preventDefault();
      overlay.classList.add("is-active");
      window.setTimeout(() => { window.location.href = url.href; }, 620);
    });
  }

  /* ---------------------------------------------------------
     INIT
     --------------------------------------------------------- */
  // Контент уже вшит в HTML на этапе сборки. Если content.js не загрузился,
  // не перезаписываем страницу пустыми значениями.
  if (CV && CV.site) {
    renderSite();
    renderHero();
    renderAbout();
    renderExperience();
    renderCases();
    renderContact();
    renderMarquee();
  }
  initPortrait();
  initLoader();
  initReveal();
  initCounters();
  initProgress();
  initNav();
  initCursor();
  initMagnetic();
  initTilt();
  initCases();
  initLightbox();
  initMenu();
  initTransition();
})();
