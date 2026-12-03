/*
 * Spica home: the "How it works" journey + hero/final Spica waves + hero demo.
 *
 * How the journey works:
 *  - A 4500px track holds a pinned stage and five pinned step links.
 *  - 1px step markers (#step-improve-marker ... #step-train-marker) sit 707px apart.
 *  - The active step = 1 + number of markers whose top has crossed the
 *    vertical middle of the viewport. Same threshold scrolling up or down.
 *  - The text for all five steps is static HTML (.journey-step); only the
 *    active one is shown, so its CSS intro replays on every change. The
 *    illustration is rebuilt from window.PANELS each time.
 */
(() => {
  const ICONS = {
    measure: '<svg class="ico" viewBox="0 0 16 16" fill="none"><path d="M8 1.5c.3 3.4 3.1 6.2 6.5 6.5-3.4.3-6.2 3.1-6.5 6.5-.3-3.4-3.1-6.2-6.5-6.5C4.9 7.7 7.7 4.9 8 1.5Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    improve: '<svg class="ico" viewBox="0 0 16 16" fill="none"><path d="M2.5 12.5 6 9l2.5 2.5 5-6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 5.5h3v3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    certify: '<svg class="ico" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="6.2" r="3.7" stroke="currentColor" stroke-width="1.2"/><path d="m5.7 9.2-1.2 5 3.5-1.6 3.5 1.6-1.2-5" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    hire: '<svg class="ico" viewBox="0 0 16 16" fill="none"><circle cx="6" cy="5.5" r="2.6" stroke="currentColor" stroke-width="1.2"/><path d="M1.8 13.5c.5-2.4 2.2-3.7 4.2-3.7s3.7 1.3 4.2 3.7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><path d="m10.5 7 1.5 1.5 2.8-3" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    train: '<svg class="ico" viewBox="0 0 16 16" fill="none"><rect x="2.5" y="8.5" width="2.6" height="5" rx=".6" stroke="currentColor" stroke-width="1.1"/><rect x="6.7" y="5.5" width="2.6" height="8" rx=".6" stroke="currentColor" stroke-width="1.1"/><rect x="10.9" y="2.5" width="2.6" height="11" rx=".6" stroke="currentColor" stroke-width="1.1"/></svg>',
  };

  // Spica palette per step (brand guide: clay, moss, wheat, ember, clay deep)
  const STEPS = [
    { key: "measure", nav: "Measure", anchor: "#journey-track", accent: "#A95F43",
      tagBorder: "linear-gradient(101deg,#A95F43 0%,#E0AA52 100%)", tagFill: "rgba(255,255,255,.92)", tagInk: "#8F4D34",
      grad: ["#D9713D", "#A95F43", "#E0AA52", "#F3D9B5"] },
    { key: "improve", nav: "Improve", anchor: "#step-improve-marker", accent: "#4A6D3F",
      tagBorder: "rgba(74,109,63,.45)", tagFill: "#EEF3E8", tagInk: "#2F4A27",
      grad: ["#F3EBD8", "#7FCB6B", "#4A6D3F"] },
    { key: "certify", nav: "Certify", anchor: "#step-certify-marker", accent: "#B07A1E",
      tagBorder: "rgba(224,170,82,.6)", tagFill: "#FBF1DD", tagInk: "#6E4A0E",
      grad: ["#FDF0D2", "#E0AA52", "#C97C5C"] },
    { key: "hire", nav: "Hire", anchor: "#step-hire-marker", accent: "#D9713D",
      tagBorder: "rgba(217,113,61,.45)", tagFill: "#FBEDE5", tagInk: "#7A3414",
      grad: ["#FAE6DC", "#D98F72", "#D9713D"] },
    { key: "train", nav: "Train", anchor: "#step-train-marker", accent: "#8F4D34",
      tagBorder: "rgba(143,77,52,.4)", tagFill: "#F5E9E2", tagInk: "#5E2F1D",
      grad: ["#F3EBD8", "#C97C5C", "#8F4D34"] },
  ];

  const $ = (s) => document.querySelector(s);
  const nav = $("#journey-nav");
  const journeyWave = $("#journey-wave");
  const spotHost = $("#visual-host");
  const items = [...document.querySelectorAll(".journey-step")];
  // look markers up by id
  const byHash = (h) => document.getElementById(h.slice(1));
  const triggers = ["#step-improve-marker", "#step-certify-marker", "#step-hire-marker", "#step-train-marker"].map(byHash);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // badge + note colours for each step
  items.forEach((el, i) => {
    const s = STEPS[i];
    el.style.setProperty("--badge-border", s.tagBorder);
    el.style.setProperty("--badge-fill", s.tagFill);
    el.style.setProperty("--badge-ink", s.tagInk);
  });

  /* ---------------- step links ---------------- */
  STEPS.forEach((p, i) => {
    const a = document.createElement("a");
    a.className = "step-link";
    a.href = p.anchor;
    a.style.setProperty("--accent", p.accent);
    a.innerHTML = ICONS[p.key] + `<span>${p.nav}</span>`;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const target = byHash(p.anchor);
      // land the marker just past the trigger line so the target step is active
      const y = i === 0
        ? target.getBoundingClientRect().top + scrollY - 64
        : target.getBoundingClientRect().top + scrollY - innerHeight / 2 + 2;
      scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
    });
    nav.appendChild(a);
  });
  const links = [...nav.children];
  new IntersectionObserver((entries, io) => {
    if (entries.some((e) => e.isIntersecting)) {
      links.forEach((l, i) => setTimeout(() => l.classList.add("in"), i * 60));
      io.disconnect();
    }
  }, { threshold: 0.1 }).observe(nav);

  /* ---------------- Spica waves ---------------- */
  const gradCanvas = document.createElement("canvas");
  journeyWave.appendChild(gradCanvas);
  // Spica Flow (spica-flow.js), with the presets recorded in the style guide
  const panelWave = SpicaFlow.create(gradCanvas, SpicaFlow.presets.step, { colors: STEPS[0].grad });

  SpicaFlow.create(document.getElementById("hero-canvas"), SpicaFlow.presets.hero, {
    colors: ["#D9713D", "#A95F43", "#E0AA52", "#DDA084"],
  });

  // final CTA band: same wave, darker palette; only starts when visible
  const finalCanvas = document.getElementById("final-canvas");
  if (finalCanvas) {
    new IntersectionObserver((entries, io) => {
      if (entries.some((e) => e.isIntersecting)) {
        // step preset turned to lie across the banner, with wider tongues
        SpicaFlow.create(finalCanvas, SpicaFlow.presets.step, {
          colors: ["#A95F43", "#4A6D3F", "#E0AA52", "#8F4D34"],
          heading: 20, ripple: 2.2, variant: 11,
        });
        io.disconnect();
      }
    }, { rootMargin: "200px" }).observe(finalCanvas);
  }

  /* ---------------- certificate QR in the verify section ---------------- */
  const vcQr = document.querySelector(".vc-qr");
  if (vcQr && window.SpicaQR) vcQr.innerHTML = window.SpicaQR(52);

  /* ---------------- hero demo ---------------- */
  const heroDemo = new HeroDemo(document.getElementById("hero-demo"));
  heroDemo.mount();
  new IntersectionObserver((entries, io) => {
    if (entries.some((e) => e.isIntersecting)) { heroDemo.start(); io.disconnect(); }
  }).observe(document.getElementById("hero-demo"));

  /* ---------------- 488px box, scaled down when the column is narrower ---------------- */
  function fit(scaleEl, box) {
    const w = scaleEl.clientWidth;
    const h = spotHost.parentElement.clientHeight - 32;
    if (!w) return;
    const s = Math.min(1, w / 488, h > 0 ? h / 488 : 1);
    box.style.transform = s < 1 ? `scale(${s})` : "none";
    scaleEl.style.height = 488 * s + "px";
  }

  /* ---------------- render a step ---------------- */
  let active = -1;
  let currentFit = () => {};

  function render(i) {
    const p = STEPS[i];
    items.forEach((el, j) => el.classList.toggle("on", j === i));
    links.forEach((l, j) => {
      l.classList.toggle("active", j === i);
      if (j === i) l.setAttribute("aria-current", "step"); else l.removeAttribute("aria-current");
    });
    panelWave.update({ colors: p.grad });

    spotHost.innerHTML = `<div class="visual-scale"><div class="visual-card"></div></div>`;
    const scaleEl = spotHost.firstElementChild;
    const box = scaleEl.firstElementChild;
    const data = window.PANELS[p.key];
    box.innerHTML = `<style>${data.css}</style>` + data.html;
    currentFit = () => fit(scaleEl, box);
    currentFit();
  }

  /* ---------------- trigger: marker crossing the viewport middle ---------------- */
  function indexFromScroll() {
    const line = innerHeight / 2;
    let i = 0;
    for (const t of triggers) if (t.getBoundingClientRect().top <= line) i++;
    return i;
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const i = indexFromScroll();
      if (i !== active) { active = i; render(i); }
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { currentFit(); onScroll(); });
  new ResizeObserver(() => currentFit()).observe(spotHost.parentElement);

  active = indexFromScroll();
  render(active);
})();
