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
  const starIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>';
  const zoomIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const playIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg>';
  const chevronIcon =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const chips = (items = []) => `<ul class="chips">${items.map((t) => `<li class="chip">${esc(t)}</li>`).join("")}</ul>`;

  /* ── Static bits: nav, intro ─────────────────────────────────────────── */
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

  /* ── Resume page ─────────────────────────────────────────────────────── */
  if (data.resume) {
    $("#resume-download").href = data.resumePdf || data.resume;
  } else {
    $('.nav-link[data-route="resume"]').hidden = true;
  }
  // The image only loads the first time the page is opened.
  const loadResume = () => {
    const img = $("#resume-img");
    if (data.resume && !img.getAttribute("src")) img.src = data.resume;
  };

  /* ── Home: expanding project bars ────────────────────────────────────── */
  // Videos are represented by their poster image.
  const asImage = (m) => (m && m.type === "youtube" ? m.poster && { src: m.poster, alt: m.alt } : m);
  // A project's cover: its `cover`, else its first image, else its first tool image.
  function coverFor(p) {
    if (p.cover) return p.cover;
    const own = asImage((p.media || [])[0]);
    if (own) return own;
    const tool = (p.tools || []).find((t) => t.media && t.media.length);
    return tool ? asImage(tool.media[0]) : null;
  }
  const isVideo = (src = "") => /\.(mp4|webm)$/i.test(src);
  const firstSentence =(s = "") => (s.match(/^.*?[.!?](?=\s|$)/) || [s])[0];

  const bars = {
    root: $("#project-bars"),
    items: [],
    active: -1,

    init() {
      const projects = data.projects.map((p) => ({ p, c: coverFor(p) })).filter((x) => x.c);
      if (!projects.length) {
        this.root.hidden = true;
        return;
      }
      this.root.innerHTML = projects
        .map(
          ({ p, c }) => `
          <a class="bar${c.fit === "contain" ? " is-contain" : ""}${p.featured ? " is-featured" : ""}" href="#work/${p.id}">
            ${
              isVideo(c.src)
                ? `<video class="bar-media" aria-label="${esc(c.alt || p.title)}" muted loop playsinline preload="none"
                     ${c.poster ? `poster="${esc(c.poster)}"` : ""} data-src="${esc(c.src)}"
                     style="object-position:${esc(c.position || "center")}"></video>`
                : `<img class="bar-media" alt="${esc(c.alt || p.title)}" draggable="false"
                     data-src="${esc(c.src)}" style="object-position:${esc(c.position || "center")}" />`
            }
            <span class="bar-head">
              <span class="bar-text">
                <span class="bar-cat">${esc(p.category)}</span>
                <span class="bar-title">${esc(p.title)}</span>
              </span>
              <span class="bar-desc">${esc(p.summary || firstSentence(p.description))}</span>
              <span class="bar-arrow">${arrowIcon}</span>
            </span>
          </a>`
        )
        .join("");

      this.items = [...this.root.querySelectorAll(".bar")];
      this.items.forEach((bar, i) => {
        bar.addEventListener("mouseenter", () => this.activate(i));
        bar.addEventListener("focus", () => this.activate(i));
        // Touch: the first tap on a collapsed bar opens it; a second tap follows the link.
        bar.addEventListener("click", (e) => {
          if (i !== this.active) {
            e.preventDefault();
            this.activate(i);
          }
        });
      });
      this.activate(0);
    },

    activate(i) {
      if (i === this.active) return;
      this.active = i;
      this.items.forEach((bar, j) => {
        const on = j === i;
        bar.classList.toggle("is-active", on);
        bar.setAttribute("aria-current", on ? "true" : "false");
        const media = $(".bar-media", bar);
        if (media.tagName === "VIDEO") {
          // Videos behave like GIFs: load on first open, play from the start while open, pause when closed.
          if (on) {
            if (!media.getAttribute("src")) media.src = media.dataset.src;
            media.currentTime = 0;
            if (!reduceMotion) media.play().catch(() => {});
          } else if (media.getAttribute("src")) {
            media.pause();
          }
        } else if (on) {
          // Load the image the first time its bar opens, and restart GIFs from their first frame.
          media.src = media.dataset.src;
        }
      });
    },
  };

  /* ── Work: project tabs + detail ─────────────────────────────────────── */
  const tabsEl = $("#project-tabs");
  const detailEl = $("#project-detail");
  let currentProject = null;
  const sectionsLabel = (p) => p.sectionsLabel || "Tools";

  tabsEl.innerHTML = data.projects
    .map((p) => {
      return `
        <a class="project-tab ${p.featured ? "is-featured" : "is-minor"}" href="#work/${p.id}" role="tab" id="tab-${p.id}" aria-controls="project-detail" aria-selected="false">
          <span class="project-tab-arrow">${arrowIcon}</span>
          <span class="project-tab-title">${esc(p.title)}</span>
          <span class="project-tab-meta">${esc(p.category)}</span>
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
              <button class="media-thumb${isVideo(m.src) ? " is-video" : ""}" data-index="${i}" aria-pressed="${i === 0}" aria-label="Show ${esc(m.caption || m.alt || `image ${i + 1}`)}">
                <img src="${esc(isVideo(m.src) ? m.poster || "" : m.src)}" alt="" loading="lazy" />
                ${isVideo(m.src) ? `<span class="thumb-play">${playIcon}</span>` : ""}
              </button>`
            )
            .join("")}</div>`
        : "";
    return `
      <div class="media-stage">${mediaFrame(first, name)}</div>
      ${media.some((m) => m.caption) ? `<p class="media-caption">${esc(first.caption || "")}</p>` : ""}
      ${thumbs}`;
  }

  // The main frame for one media item: a zoomable image, or a video with a playbar to scrub through.
  function mediaFrame(m, name) {
    if (isVideo(m.src)) {
      return `
        <div class="media-frame is-video">
          <video src="${esc(m.src)}" ${m.poster ? `poster="${esc(m.poster)}"` : ""} aria-label="${esc(m.alt || name)}"
                 controls muted loop playsinline preload="metadata" data-autoplay></video>
        </div>`;
    }
    return `
      <button class="media-frame" aria-label="Enlarge image">
        <img src="${esc(m.src)}" alt="${esc(m.alt || name)}" loading="lazy" />
        <span class="zoom-hint">${zoomIcon}</span>
      </button>`;
  }

  // Videos play (muted, looping) while on screen and pause when scrolled away; the playbar lets visitors scrub.
  const videoWatcher =
    "IntersectionObserver" in window && !reduceMotion
      ? new IntersectionObserver(
          (entries) =>
            entries.forEach(({ target: v, isIntersecting }) => {
              if (isIntersecting) {
                if (!v.userPaused) v.play().catch(() => {});
              } else if (!v.paused) {
                v.autoPausing = true;
                v.pause();
              }
            }),
          { threshold: 0.5 }
        )
      : null;
  function watchVideos(root) {
    root.querySelectorAll("video[data-autoplay]").forEach((v) => {
      // Respect a visitor's own pause: don't restart the video when it scrolls back into view.
      v.addEventListener("pause", () => {
        if (v.autoPausing) v.autoPausing = false;
        else v.userPaused = true;
      });
      v.addEventListener("play", () => (v.userPaused = false));
      if (videoWatcher) videoWatcher.observe(v);
    });
  }

  // "View more": the brief I was given and a step-by-step of how the tool is used, hidden until opened.
  function renderMore(t) {
    const steps = t.workflow || [];
    if (!t.brief && !steps.length) return "";
    return `
      <details class="tool-more">
        <summary><span class="tool-more-label"></span>${chevronIcon}</summary>
        <div class="tool-more-body">
          ${t.brief ? `<p class="tool-label">The brief</p><p>${esc(t.brief)}</p>` : ""}
          ${
            steps.length
              ? `<p class="tool-label">How it works</p><ol class="tool-steps">${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`
              : ""
          }
        </div>
      </details>`;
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
          ${p.highlight ? `<p class="project-highlight">${starIcon}<span>${esc(p.highlight)}</span></p>` : ""}
        </div>
        <dl class="project-facts">
          ${p.role ? `<div><dt>My role</dt><dd>${esc(p.role)}</dd></div>` : ""}
          ${p.team ? `<div><dt>${esc(p.teamLabel || "Team")}</dt><dd>${esc(p.team)}</dd></div>` : ""}
          <div><dt>Built with</dt><dd>${chips(p.builtWith)}</dd></div>
          ${tools.length && p.numbered !== false ? `<div><dt>${esc(sectionsLabel(p))}</dt><dd>${tools.length} featured below</dd></div>` : ""}
          ${links ? `<div><dt>Links</dt><dd class="project-links">${links}</dd></div>` : ""}
        </dl>
        ${hasHero ? `<div class="project-hero tool-media" data-media="__project">${renderMedia(p)}</div>` : ""}
      </article>
      ${
        tools.length
          ? `<div class="tools">${tools
              .map((t, i) => {
                const hasMedia = t.media && t.media.length;
                const code = t.code; // no own folder/script → no "View code" button
                return `
                <section class="tool${hasMedia ? "" : " tool--text"}" id="tool-${t.id}" aria-labelledby="tool-${t.id}-title">
                  ${hasMedia ? `<div class="tool-media" data-media="${t.id}">${renderMedia(t)}</div>` : ""}
                  <div class="tool-head">
                    ${p.numbered !== false ? `<span class="tool-num">${pad(i + 1)} / ${pad(tools.length)}</span>` : ""}
                    <h4 id="tool-${t.id}-title">${esc(t.name)}</h4>
                  </div>
                  <div class="tool-body">
                    ${t.builtWith ? chips(t.builtWith) : ""}
                    <p class="tool-desc">${esc(t.summary || t.description)}</p>
                    ${t.impact ? `<div class="tool-impact"><p class="tool-label">Impact</p><p>${esc(t.impact)}</p></div>` : ""}
                    ${renderMore(t)}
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
      const stage = $(".media-stage", wrap);
      const caption = $(".media-caption", wrap);
      const name = owner.name || owner.title;
      // Images open in the lightbox; videos are scrubbed with their own playbar instead.
      const bindStage = () => {
        const frame = $("button.media-frame", stage);
        if (frame) frame.addEventListener("click", () => openLightbox($("img", frame).src, $("img", frame).alt));
        watchVideos(stage);
      };
      wrap.querySelectorAll(".media-thumb").forEach((btn) =>
        btn.addEventListener("click", () => {
          const m = owner.media[+btn.dataset.index];
          stage.innerHTML = mediaFrame(m, name);
          bindStage();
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
      if (stage) bindStage();
    });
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
        // Arriving from another view (e.g. a link on the home page) → jump instantly; otherwise glide.
        const behavior = reduceMotion || !fromNav ? "instant" : "smooth";
        requestAnimationFrame(() => el.scrollIntoView({ behavior, block: "start" }));
      }
    } else if (fromNav && id && tabsEl.getBoundingClientRect().top < 0) {
      // User picked a project after scrolling down — bring the tabs back into view.
      tabsEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }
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

  /* ── Scroll cue (Work view) ──────────────────────────────────────────── */
  const scrollCue = $("#scroll-cue");
  const toTop = $("#to-top");
  function updateScrollCue() {
    const roomBelow = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    // Only a hint at the start: fade out once the visitor begins scrolling (or if nothing is below).
    scrollCue.classList.toggle("is-hidden", window.scrollY > 80 || roomBelow < 40);
    // Back-to-top appears once the visitor is well into the page.
    toTop.classList.toggle("is-hidden", window.scrollY < window.innerHeight * 0.6);
  }
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  window.addEventListener("scroll", updateScrollCue, { passive: true });
  window.addEventListener("resize", updateScrollCue);
  // Images loading or a new project rendering change the page height without a scroll.
  if ("ResizeObserver" in window) new ResizeObserver(updateScrollCue).observe(detailEl);

  /* ── Router ──────────────────────────────────────────────────────────── */
  const views = { home: $("#view-home"), work: $("#view-work"), resume: $("#view-resume") };
  let currentView = null;

  function route() {
    const [view, projectId, toolId] = location.hash.replace(/^#\/?/, "").split("/");
    const target = view in views && (view !== "resume" || data.resume) ? view : "home";
    const switching = target !== currentView;

    if (switching) {
      Object.entries(views).forEach(([k, el]) => (el.hidden = k !== target));
      document.querySelectorAll(".nav-link").forEach((a) => a.classList.toggle("is-active", a.dataset.route === target));
      currentView = target;
      if (!toolId) window.scrollTo(0, 0);
    }

    if (target === "work") {
      selectProject(projectId, toolId, !switching);
      requestAnimationFrame(updateScrollCue);
    }
    if (target === "resume") loadResume();
  }

  bars.init();
  window.addEventListener("hashchange", route);
  route();
})();
