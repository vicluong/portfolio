(() => {
  "use strict";

  const data = window.PORTFOLIO;
  const $ = (sel, root = document) => root.querySelector(sel);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const arrowIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const zoomIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const chips = (items = []) => `<ul class="chips">${items.map((t) => `<li class="chip">${esc(t)}</li>`).join("")}</ul>`;

  /* ── Static bits: nav, intro, footer ─────────────────────────────────── */
  const ghHandle = data.github.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  $("#nav-github").href = data.github;
  $("#nav-linkedin").href = data.linkedin;
  $("#intro-name").textContent = data.name;
  $("#intro-role").textContent = data.role;
  $("#intro-blurb").textContent = data.blurb;
  const introGh = $("#intro-github");
  introGh.href = data.github;
  introGh.prepend($("#nav-github svg").cloneNode(true));
  $("#intro-github-label").textContent = ghHandle;
  document.title = `${data.name} — Portfolio`;
  $("#site-footer").innerHTML =
    `<span>© ${new Date().getFullYear()} ${esc(data.name)}</span>` +
    `<span><a href="${esc(data.github)}" target="_blank" rel="noopener">GitHub</a> · ` +
    `<a href="${esc(data.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></span>`;

  /* ── Carousel ────────────────────────────────────────────────────────── */
  // Each project's hero image (if any) followed by each of its tools that has an image.
  // Videos appear in the carousel as their poster image.
  const slideImg = (m) => (m.type === "youtube" ? m.poster && { src: m.poster, alt: m.alt } : m);
  const slides = data.projects.flatMap((p) => [
    ...(p.media && p.media.length && slideImg(p.media[0])
      ? [{ project: p, label: p.category, title: p.title, href: `#work/${p.id}`, img: slideImg(p.media[0]) }]
      : []),
    ...(p.tools || [])
      .filter((t) => t.media && t.media.length)
      .map((t) => ({ project: p, label: p.title, title: t.name, href: `#work/${p.id}/${t.id}`, img: t.media[0] })),
  ]);

  const carousel = {
    index: 0,
    timer: null,
    track: $("#carousel-track"),
    dots: $("#carousel-dots"),
    counter: $("#carousel-counter"),
    root: $("#carousel"),

    init() {
      if (!slides.length) {
        this.root.hidden = true;
        return;
      }
      this.track.innerHTML = slides
        .map(
          (s, i) => `
          <a class="slide" href="${s.href}" role="group" aria-roledescription="slide"
             aria-label="${i + 1} of ${slides.length}: ${esc(s.title)}" draggable="false" ${i ? 'tabindex="-1"' : ""}>
            <img src="${esc(s.img.src)}" alt="${esc(s.img.alt || s.title)}" ${i ? 'loading="lazy"' : ""} draggable="false" />
            <span class="slide-caption">
              <span class="slide-caption-text">
                <span class="slide-caption-project">${esc(s.label)}</span>
                <span class="slide-caption-title">${esc(s.title)}</span>
              </span>
              <span class="slide-caption-arrow">${arrowIcon}</span>
            </span>
          </a>`
        )
        .join("");
      this.dots.innerHTML = slides
        .map((s) => `<button class="carousel-dot" aria-label="Go to ${esc(s.title)}"></button>`)
        .join("");
      [...this.dots.children].forEach((d, i) => d.addEventListener("click", () => this.go(i, true)));
      $("#carousel-prev").addEventListener("click", () => this.go(this.index - 1, true));
      $("#carousel-next").addEventListener("click", () => this.go(this.index + 1, true));

      this.root.addEventListener("mouseenter", () => this.stop());
      this.root.addEventListener("mouseleave", () => this.start());
      this.root.addEventListener("focusin", () => this.stop());
      this.root.addEventListener("focusout", () => this.start());
      this.root.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") this.go(this.index - 1, true);
        if (e.key === "ArrowRight") this.go(this.index + 1, true);
      });
      document.addEventListener("visibilitychange", () => (document.hidden ? this.stop() : this.start()));
      this.enableSwipe();
      this.go(0);
    },

    go(i, user = false) {
      const n = slides.length;
      this.index = ((i % n) + n) % n;
      this.track.style.transform = `translateX(-${this.index * 100}%)`;
      [...this.track.children].forEach((el, j) => {
        el.tabIndex = j === this.index ? 0 : -1;
        el.setAttribute("aria-hidden", j === this.index ? "false" : "true");
      });
      [...this.dots.children].forEach((d, j) => d.setAttribute("aria-current", j === this.index ? "true" : "false"));
      this.counter.innerHTML = `${pad(this.index + 1)} <span>/ ${pad(n)}</span>`;
      if (user) this.start();
    },

    start() {
      this.stop();
      if (reduceMotion || slides.length < 2 || $("#view-home").hidden) return;
      if (this.root.matches(":hover") || this.root.contains(document.activeElement)) return;
      this.timer = setInterval(() => this.go(this.index + 1), 5000);
    },

    stop() {
      clearInterval(this.timer);
      this.timer = null;
    },

    enableSwipe() {
      let x0 = null;
      let moved = false;
      const vp = this.track.parentElement;
      vp.addEventListener("pointerdown", (e) => {
        x0 = e.clientX;
        moved = false;
      });
      vp.addEventListener("pointerup", (e) => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 40) {
          moved = true;
          this.go(this.index + (dx < 0 ? 1 : -1), true);
        }
      });
      vp.addEventListener("pointercancel", () => (x0 = null));
      // Swallow the click that follows a swipe so it doesn't follow the link.
      vp.addEventListener(
        "click",
        (e) => {
          if (moved) {
            e.preventDefault();
            moved = false;
          }
        },
        true
      );
    },
  };

  /* ── Work: project tabs + detail ─────────────────────────────────────── */
  const tabsEl = $("#project-tabs");
  const detailEl = $("#project-detail");
  let currentProject = null;
  const sectionsLabel = (p) => p.sectionsLabel || "Tools";

  tabsEl.innerHTML = data.projects
    .map((p, i) => {
      const n = (p.tools || []).length;
      const meta = n ? `${p.category} · ${n} ${sectionsLabel(p).toLowerCase()}` : p.category;
      return `
        <a class="project-tab" href="#work/${p.id}" role="tab" id="tab-${p.id}" aria-controls="project-detail" aria-selected="false">
          <span class="project-tab-index">${pad(i + 1)}</span>
          <span class="project-tab-arrow">${arrowIcon}</span>
          <span class="project-tab-title">${esc(p.title)}</span>
          <span class="project-tab-meta">${esc(meta)}</span>
        </a>`;
    })
    .join("");

  // `item` is a tool or a project: anything with a `media` array and a name/title.
  function renderMedia(item) {
    const media = item.media || [];
    const name = item.name || item.title;
    if (!media.length) return "";
    if (media[0].type === "youtube") {
      const v = media[0];
      return `
        <div class="media-video">
          <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?rel=0"
                  title="${esc(v.alt || name)}" loading="lazy" allowfullscreen
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerpolicy="strict-origin-when-cross-origin"></iframe>
        </div>`;
    }
    if (item.mediaLayout === "row") {
      // All images side by side at equal height (widths set from each image's aspect ratio once loaded).
      return `<div class="media-row">${media
        .map(
          (m) => `
          <button class="media-row-item" aria-label="Enlarge ${esc(m.alt || name)}">
            <img src="${esc(m.src)}" alt="${esc(m.alt || name)}" loading="lazy" />
          </button>`
        )
        .join("")}</div>`;
    }
    const first = media[0];
    const thumbs =
      media.length > 1
        ? `<div class="media-thumbs">${media
            .map(
              (m, i) => `
              <button class="media-thumb" data-index="${i}" aria-pressed="${i === 0}" aria-label="Show ${esc(m.caption || m.alt || `image ${i + 1}`)}">
                <img src="${esc(m.src)}" alt="" loading="lazy" />
              </button>`
            )
            .join("")}</div>`
        : "";
    return `
      <button class="media-frame" aria-label="Enlarge image">
        <img src="${esc(first.src)}" alt="${esc(first.alt || name)}" loading="lazy" />
        <span class="zoom-hint">${zoomIcon}</span>
      </button>
      ${media.some((m) => m.caption) ? `<p class="media-caption">${esc(first.caption || "")}</p>` : ""}
      ${thumbs}`;
  }

  function renderProject(p) {
    const tools = p.tools || [];
    const links = (p.links || [])
      .map((l) => `<a class="text-link" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${arrowIcon}</a>`)
      .join("");

    const hasHero = p.media && p.media.length;
    detailEl.innerHTML = `
      <article class="project-intro">
        <div>
          <p class="eyebrow">${esc(p.category)}</p>
          <h3>${esc(p.title)}</h3>
          <p class="project-intro-desc">${esc(p.description)}</p>
        </div>
        <dl class="project-facts">
          ${p.role ? `<div><dt>My role</dt><dd>${esc(p.role)}</dd></div>` : ""}
          ${p.team ? `<div><dt>Team</dt><dd>${esc(p.team)}</dd></div>` : ""}
          <div><dt>Built with</dt><dd>${chips(p.builtWith)}</dd></div>
          ${tools.length ? `<div><dt>${esc(sectionsLabel(p))}</dt><dd>${tools.length} featured below</dd></div>` : ""}
          ${links ? `<div><dt>Links</dt><dd class="project-links">${links}</dd></div>` : ""}
        </dl>
        ${hasHero ? `<div class="project-hero tool-media" data-media="__project">${renderMedia(p)}</div>` : ""}
      </article>
      ${
        tools.length
          ? `<div class="tools">${tools
              .map((t, i) => {
                const hasMedia = t.media && t.media.length;
                const code = t.code || p.codeFallback;
                return `
                <section class="tool reveal${hasMedia ? "" : " tool--text"}" id="tool-${t.id}" aria-labelledby="tool-${t.id}-title">
                  ${hasMedia ? `<div class="tool-media" data-media="${t.id}">${renderMedia(t)}</div>` : ""}
                  <div class="tool-head">
                    <span class="tool-num">${pad(i + 1)} / ${pad(tools.length)}</span>
                    <h4 id="tool-${t.id}-title">${esc(t.name)}</h4>
                  </div>
                  <div class="tool-body">
                    ${t.builtWith ? chips(t.builtWith) : ""}
                    <p class="tool-desc">${esc(t.description)}</p>
                    ${code ? `<a class="text-link" href="${esc(code)}" target="_blank" rel="noopener">View code ${arrowIcon}</a>` : ""}
                  </div>
                </section>`;
              })
              .join("")}</div>`
          : ""
      }`;

    // Per-tool image switching
    detailEl.querySelectorAll(".tool-media").forEach((wrap) => {
      const key = wrap.dataset.media;
      const owner = key === "__project" ? p : tools.find((t) => t.id === key);
      const mainImg = $(".media-frame img", wrap);
      const caption = $(".media-caption", wrap);
      wrap.querySelectorAll(".media-thumb").forEach((btn) =>
        btn.addEventListener("click", () => {
          const m = owner.media[+btn.dataset.index];
          mainImg.src = m.src;
          mainImg.alt = m.alt || owner.name || owner.title;
          if (caption) caption.textContent = m.caption || "";
          wrap.querySelectorAll(".media-thumb").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        })
      );
      wrap.querySelectorAll(".media-row-item").forEach((btn) => {
        const img = $("img", btn);
        const fit = () => img.naturalWidth && (btn.style.flexGrow = img.naturalWidth / img.naturalHeight);
        if (img.complete) fit();
        else img.addEventListener("load", fit);
        btn.addEventListener("click", () => openLightbox(img.src, img.alt));
      });
      const frame = $(".media-frame", wrap);
      if (frame) frame.addEventListener("click", () => openLightbox(mainImg.src, mainImg.alt));
    });

    observeReveals();
  }

  function selectProject(id, toolId, fromNav) {
    const project = data.projects.find((p) => p.id === id) || data.projects[0];
    if (project !== currentProject) {
      currentProject = project;
      renderProject(project);
      tabsEl.querySelectorAll(".project-tab").forEach((t) =>
        t.setAttribute("aria-selected", String(t.id === `tab-${project.id}`))
      );
      detailEl.setAttribute("aria-labelledby", `tab-${project.id}`);
    }
    if (toolId) {
      const el = document.getElementById(`tool-${toolId}`);
      if (el) {
        el.classList.add("is-in");
        // Arriving from another view (e.g. a carousel slide) → jump instantly; otherwise glide.
        const behavior = reduceMotion || !fromNav ? "instant" : "smooth";
        requestAnimationFrame(() => el.scrollIntoView({ behavior, block: "start" }));
      }
    } else if (fromNav && id && tabsEl.getBoundingClientRect().top < 0) {
      // User picked a project after scrolling down — bring the tabs back into view.
      tabsEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }
  }

  /* ── Reveal on scroll ────────────────────────────────────────────────── */
  let io = null;
  function observeReveals() {
    const els = detailEl.querySelectorAll(".reveal:not(.is-in)");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    if (!io) {
      io = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("is-in");
              io.unobserve(e.target);
            }
          }),
        { rootMargin: "0px 0px -10% 0px", threshold: 0.08 }
      );
    }
    els.forEach((el) => io.observe(el));
  }

  /* ── Lightbox ────────────────────────────────────────────────────────── */
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightbox-img");
  function openLightbox(src, alt) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    if (typeof lightbox.showModal === "function") lightbox.showModal();
    else window.open(src, "_blank", "noopener");
  }
  $("#lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  /* ── Router ──────────────────────────────────────────────────────────── */
  const views = { home: $("#view-home"), work: $("#view-work") };
  let currentView = null;

  function route() {
    const [view, projectId, toolId] = location.hash.replace(/^#\/?/, "").split("/");
    const target = view === "work" ? "work" : "home";
    const switching = target !== currentView;

    if (switching) {
      Object.entries(views).forEach(([k, el]) => (el.hidden = k !== target));
      document.querySelectorAll(".nav-link").forEach((a) => a.classList.toggle("is-active", a.dataset.route === target));
      currentView = target;
      if (!toolId) window.scrollTo(0, 0);
    }

    if (target === "work") {
      carousel.stop();
      selectProject(projectId, toolId, !switching);
    } else {
      carousel.start();
    }
  }

  carousel.init();
  window.addEventListener("hashchange", route);
  route();
})();
