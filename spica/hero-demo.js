/*
 * Hero product demo: a 5-tab mock of the Spica app that auto-advances
 * (progress bar under the active tab).
 *
 *  tabs: test → report → progress → candidates → verify, 7s each
 *  - hovering the tab bar pauses the timer and resumes with the remainder
 *  - clicking a tab takes over: auto-advance stops
 *  - every tab switch rebuilds the view, so its CSS intro replays
 * The demo is drawn at 1200 x 640 and scaled to the host width.
 * Names, scores and codes are sample data for illustration only.
 */
(() => {
  const W = 1200, H = 640, TAB_MS = 7000;
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const ICON = {
    test: '<svg viewBox="0 0 16 16" fill="none"><rect x="5" y="1.8" width="6" height="8" rx="3" stroke="currentColor" stroke-width="1.3"/><path d="M3 8a5 5 0 0 0 10 0M8 13v1.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    report: '<svg viewBox="0 0 16 16" fill="none"><rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.3"/><path d="M5 10.5v-2M8 10.5v-5M11 10.5v-3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    progress: '<svg viewBox="0 0 16 16" fill="none"><path d="M2 12.5 6 8.5l2.5 2.5 5.5-6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    candidates: '<svg viewBox="0 0 16 16" fill="none"><circle cx="6" cy="5.5" r="2.6" stroke="currentColor" stroke-width="1.3"/><path d="M1.8 13.5c.5-2.4 2.2-3.7 4.2-3.7s3.7 1.3 4.2 3.7M11 4.2a2.4 2.4 0 0 1 0 4.6M12.5 10c1 .6 1.6 1.8 1.8 3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
    verify: '<svg viewBox="0 0 16 16" fill="none"><path d="M8 1.8 13 3.6v4c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6v-4L8 1.8Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="m5.6 8 1.7 1.7 3.1-3.3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const TABS = [
    { key: "test", label: "Take a test" },
    { key: "report", label: "Skill report" },
    { key: "progress", label: "Progress" },
    { key: "candidates", label: "Candidates" },
    { key: "verify", label: "Verify" },
  ];

  const CSS = `
  .hd{position:relative;width:${W}px;height:${H}px;transform-origin:top left;font-family:Inter,'Segoe UI',Helvetica,Arial,sans-serif;color:#2E2419;-webkit-font-smoothing:antialiased}
  .hd *{box-sizing:border-box}
  .hd-win{position:absolute;inset:0;border-radius:18px;padding:5px;background:rgba(253,251,246,.45);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.4),inset 2px 2px 2px #fff,inset -2px -2px 4px rgba(0,0,0,.05),0 30px 80px rgba(46,36,25,.18)}
  .hd-app{position:relative;height:100%;border-radius:14px;background:#FDFBF6;overflow:hidden;display:flex;flex-direction:column}
  .hd-chrome{height:42px;flex:0 0 auto;display:flex;align-items:center;gap:14px;padding:0 16px;border-bottom:1px solid #EDE4D2;background:#fff}
  .hd-dots{display:flex;gap:6px}.hd-dots i{width:10px;height:10px;border-radius:50%;background:#E6DCC8}
  .hd-url{margin:0 auto;padding:4px 14px;border-radius:7px;background:#F6F0E3;font-size:12px;color:#6B5F4F;font-family:'IBM Plex Mono',monospace}
  .hd-tabs{display:grid;grid-template-columns:repeat(5,1fr);flex:0 0 auto;border-bottom:1px solid #EDE4D2;background:#fff}
  .hd-tab{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border:0;border-left:1px solid #F1EADB;background:transparent;cursor:pointer;font-family:Outfit,Inter,sans-serif;font-weight:500;font-size:15px;color:#6B5F4F}
  .hd-tab:first-child{border-left:0}
  .hd-tab svg{width:17px;height:17px}
  .hd-tab:hover{background:#FBF7EE;color:#2E2419}
  .hd-tab.on{color:#2E2419;background:#FDFBF6}
  .hd-tab.on svg{color:#A95F43}
  .hd-tab:focus-visible{outline:2px solid #8F4D34;outline-offset:-2px}
  .hd-bar{position:absolute;left:0;bottom:-1px;height:2px;width:0;background:#A95F43}
  .hd-tab.on .hd-bar.run{animation:hdBar var(--ms) linear forwards}
  .hd-tab.on .hd-bar.full{width:100%}
  .hd-paused .hd-bar{animation-play-state:paused!important}
  @keyframes hdBar{from{width:0}to{width:100%}}
  .hd-view{flex:1;min-height:0;padding:22px;display:flex;gap:18px}
  .hd-card{border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1px #EDE4D2}
  .hd-t{font-family:Outfit,Inter,sans-serif;font-weight:600;letter-spacing:-.01em}
  .hd-sub{font-size:13px;color:#6B5F4F}
  .hd-mono{font-family:'IBM Plex Mono',monospace}
  .hd-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:100px;background:#F3EBD8;font-size:12.5px;font-weight:500;white-space:nowrap}
  .hd-lv{font-family:Outfit,sans-serif;font-weight:700;padding:2px 8px;border-radius:7px;background:#F3EBD8;font-size:13px}
  .u{animation:hdUp .5s cubic-bezier(.2,.7,.3,1) both}
  .p{animation:hdPop .55s cubic-bezier(.34,1.25,.5,1) both}
  @keyframes hdUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  @keyframes hdPop{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}
  @keyframes hdGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  @keyframes hdRise{from{transform:scaleY(0)}to{transform:scaleY(1)}}
  @keyframes hdDraw{to{stroke-dashoffset:0}}
  @keyframes hdShimmer{0%{background-position:200% 50%}100%{background-position:0% 50%}}
  @keyframes hdWave{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
  @keyframes hdBlink{50%{opacity:.25}}
  @keyframes hdSlide{from{left:0}to{left:var(--to)}}
  .hd-ai{font-family:Outfit,sans-serif;font-weight:600;background:linear-gradient(90deg,#A95F43,#E0AA52,#A95F43);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hdShimmer 2.2s linear infinite}

  /* test */
  .ts-main{flex:1;display:flex;flex-direction:column;gap:16px;padding:24px}
  .ts-q{font-family:Outfit,sans-serif;font-size:30px;line-height:1.25;font-weight:500;letter-spacing:-.015em;max-width:620px}
  .ts-wave{flex:1;display:flex;align-items:center;justify-content:center;gap:4px;border-radius:12px;background:linear-gradient(90deg,rgba(217,113,61,.07),rgba(224,170,82,.13))}
  .ts-wave i{display:block;width:5px;border-radius:3px;background:#D9713D;animation:hdWave .8s ease-in-out infinite alternate}
  .ts-rec{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:#6B5F4F}
  .ts-rec::before{content:"";width:9px;height:9px;border-radius:50%;background:#B4523F;animation:hdBlink 1s steps(2) infinite}
  .ts-side{width:300px;display:flex;flex-direction:column;gap:14px}
  .ts-cam{height:200px;border-radius:12px;position:relative;overflow:hidden;background:radial-gradient(60% 70% at 50% 100%,#C97C5C 0 40%,transparent 41%),radial-gradient(circle at 50% 40%,#DDA084 0 17%,transparent 18%),linear-gradient(160deg,#EADFC4,#D8C7A6)}
  .ts-cam span{position:absolute;left:10px;top:10px;font-size:11.5px;padding:3px 9px;border-radius:100px;background:rgba(24,20,13,.6);color:#F4E9D6}
  .ts-nav{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
  .ts-nav i{height:30px;border-radius:7px;display:grid;place-items:center;font-style:normal;font-size:12px;background:#F3EBD8;color:#6B5F4F}
  .ts-nav i.d{background:#4A6D3F;color:#fff}.ts-nav i.c{box-shadow:inset 0 0 0 2px #A95F43;background:#fff;color:#2E2419}

  /* report */
  .rp-main{flex:1;display:flex;flex-direction:column;gap:16px}
  .rp-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px}
  .rp-scale{position:relative;padding:20px 20px 16px}
  .rp-bands{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
  .rp-bands span{height:38px;border-radius:8px;display:grid;place-items:center;font-family:Outfit,sans-serif;font-weight:600;font-size:15px;background:#F3EBD8;color:#6B5F4F}
  .rp-bands span.hit{background:linear-gradient(135deg,#C97C5C,#A95F43);color:#fff}
  .rp-mark{position:absolute;top:8px;width:2px;height:62px;background:#2E2419;border-radius:2px;animation:hdSlide 1.6s cubic-bezier(.2,.7,.3,1) .3s both}
  .rp-mark::before{content:"You";position:absolute;top:-2px;left:6px;font-size:11px;font-weight:600}
  .rp-skills{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
  .rp-sk{padding:16px;display:flex;flex-direction:column;gap:8px}
  .rp-sk b{font-family:Outfit,sans-serif;font-weight:600;font-size:34px;letter-spacing:-.02em;line-height:1}
  .rp-bar{height:7px;border-radius:5px;background:#F3EBD8;overflow:hidden}
  .rp-bar i{display:block;height:100%;border-radius:5px;transform-origin:left;animation:hdGrow 1s cubic-bezier(.2,.7,.3,1) both}
  .rp-side{width:330px;padding:20px;display:flex;flex-direction:column;gap:12px;background:linear-gradient(160deg,rgba(169,95,67,.06),rgba(224,170,82,.10)),#fff;box-shadow:inset 0 0 0 1px rgba(169,95,67,.25)}
  .rp-side h5{margin:4px 0 0;font-family:Outfit,sans-serif;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#8F4D34}
  .rp-side p{margin:0;font-size:14px;line-height:1.55}

  /* progress */
  .pg-chart{flex:1;position:relative;padding:20px 24px;display:flex;flex-direction:column;justify-content:space-between}
  .pg-chart svg{display:block}
  .pg-side{width:310px;display:flex;flex-direction:column;gap:10px}
  .pg-ms{display:flex;align-items:center;gap:12px;padding:13px 14px}
  .pg-ms i{flex:0 0 auto;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-family:Outfit,sans-serif;font-weight:700;font-size:11px;background:#F3EBD8}

  /* candidates */
  .cd-main{flex:1;display:flex;flex-direction:column;gap:14px}
  .cd-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
  .cd-stat{padding:14px 16px}
  .cd-stat b{display:block;font-family:Outfit,sans-serif;font-weight:600;font-size:30px;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
  .cd-tbl{flex:1;padding:6px 16px;overflow:hidden}
  .cd-r{display:grid;grid-template-columns:34px 1.4fr 1fr 60px 60px 60px 60px 170px;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #F3EDE0;font-size:13.5px}
  .cd-r.h{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#9A8C76}
  .cd-av{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-family:Outfit,sans-serif;font-weight:600;font-size:11px;background:#F6D6C2}
  .cd-st{justify-self:start;font-size:12px;font-weight:500;padding:4px 10px;border-radius:100px}

  /* verify */
  .vf-cert{flex:1.1;position:relative;padding:32px 36px;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(120% 120% at 100% 0%,rgba(224,170,82,.35),transparent 55%),linear-gradient(150deg,#FDFBF6,#F3EBD8);box-shadow:inset 0 0 0 1px rgba(169,95,67,.35),inset 0 0 0 9px #FDFBF6,inset 0 0 0 10px rgba(169,95,67,.2)}
  .vf-wm{font-family:'Playfair Display',Georgia,serif;font-weight:700;font-size:34px;line-height:1}
  .vf-big{font-family:Outfit,sans-serif;font-weight:700;font-size:110px;line-height:.9;color:#8F4D34;letter-spacing:-.04em}
  .vf-side{flex:.9;display:flex;flex-direction:column;gap:14px}
  .vf-in{display:flex;gap:10px}
  .vf-field{flex:1;height:48px;border-radius:10px;box-shadow:inset 0 0 0 1px #D8CBB0;background:#fff;display:flex;align-items:center;padding:0 14px;font-size:16px}
  .vf-field span{display:inline-block;width:0;overflow:hidden;white-space:nowrap;animation:vfType 1s steps(8) .6s forwards}
  @keyframes vfType{to{width:8ch}}
  .vf-btn{height:48px;padding:0 22px;border-radius:100px;background:#A95F43;color:#fff;display:grid;place-items:center;font-family:Outfit,sans-serif;font-weight:500}
  .vf-ok{display:flex;gap:14px;align-items:center;padding:18px;border-radius:12px;background:#E3EAD9}
  .vf-ok i{flex:0 0 auto;width:38px;height:38px;border-radius:50%;background:#4A6D3F;display:grid;place-items:center}
  .vf-rows div{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #F3EDE0;font-size:14px}
  .vf-rows span:first-child{color:#6B5F4F}
  `;

  const tick = '<svg width="16" height="16" viewBox="0 0 12 12"><path d="m2.5 6.2 2.2 2.2 4.8-4.9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const d = (s) => `style="animation-delay:${s}s"`;

  function qr(size, n = 21) {
    let seed = 4821; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const c = size / n; let r = "";
    const f = (x, y) => `<rect x="${x * c}" y="${y * c}" width="${7 * c}" height="${7 * c}" fill="#2E2419"/><rect x="${(x + 1) * c}" y="${(y + 1) * c}" width="${5 * c}" height="${5 * c}" fill="#fff"/><rect x="${(x + 2) * c}" y="${(y + 2) * c}" width="${3 * c}" height="${3 * c}" fill="#2E2419"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > 0.52) r += `<rect x="${(x * c).toFixed(2)}" y="${(y * c).toFixed(2)}" width="${c.toFixed(2)}" height="${c.toFixed(2)}" fill="#2E2419"/>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="background:#fff;padding:6px;border-radius:8px;box-shadow:0 0 0 1px #EDE4D2;box-sizing:content-box">${r}${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</svg>`;
  }

  const VIEWS = {
    test() {
      const bars = Array.from({ length: 70 }, (_, i) => `<i style="height:${20 + Math.round(Math.abs(Math.sin(i * 1.3) * 50 + Math.cos(i * .45) * 18))}px;animation-delay:${(i % 11) * -0.09}s"></i>`).join("");
      const nav = Array.from({ length: 12 }, (_, i) => `<i class="${i < 3 ? "d" : i === 3 ? "c" : ""}">${i + 1}</i>`).join("");
      return `
        <div class="hd-card ts-main u">
          <div style="display:flex;justify-content:space-between;align-items:center"><span class="hd-chip">Speaking · Task 4 of 12</span><span class="ts-rec hd-mono">Speak · 01:24 left</span></div>
          <div class="ts-q">Tell us about a time you helped a customer solve a difficult problem. What did you do, and what happened?</div>
          <div class="hd-sub">Prepare for 15 seconds, then speak for up to 1 minute.</div>
          <div class="ts-wave">${bars}</div>
        </div>
        <div class="ts-side">
          <div class="ts-cam u" ${d(.15)}><span>● Proctoring on</span></div>
          <div class="hd-card u" style="padding:14px;display:flex;flex-direction:column;gap:8px;animation-delay:.25s">
            <div class="hd-t" style="font-size:14px">Checks before the test</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px"><span class="hd-chip" style="background:#E3EAD9;color:#4A6D3F">✓ Camera</span><span class="hd-chip" style="background:#E3EAD9;color:#4A6D3F">✓ Microphone</span><span class="hd-chip" style="background:#E3EAD9;color:#4A6D3F">✓ Screen sharing</span></div>
          </div>
          <div class="hd-card u" style="padding:14px;animation-delay:.35s"><div class="hd-sub" style="margin-bottom:8px">Questions</div><div class="ts-nav">${nav}</div></div>
        </div>`;
    },
    report() {
      const sk = (n, lv, v, c, t) => `<div class="hd-card rp-sk p" ${d(t)}><span class="hd-sub">${n}</span><div style="display:flex;align-items:baseline;justify-content:space-between"><b data-count="${v}">0</b><span class="hd-lv">${lv}</span></div><div class="rp-bar"><i style="width:${(v - 10) / 80 * 100}%;background:${c};animation-delay:${t + .2}s"></i></div></div>`;
      return `
        <div class="rp-main">
          <div class="hd-card rp-head u"><div><div class="hd-t" style="font-size:20px">Alex Morgan</div><div class="hd-sub">English 4 Skills Essentials · 2 Dec 2026 · scored on the 10–90 scale</div></div><div style="display:flex;gap:8px;align-items:center"><span class="hd-sub">Overall</span><span class="hd-lv" style="font-size:22px;padding:4px 12px;background:#A95F43;color:#fff">B2</span><b class="hd-t" style="font-size:22px" data-count="66">0</b></div></div>
          <div class="hd-card rp-scale u" ${d(.1)}>
            <div class="rp-bands">${LV.map((l) => `<span class="${l === "B2" ? "hit" : ""}">${l}</span>`).join("")}</div>
            <div class="rp-mark" style="--to:calc(20px + (100% - 40px) * .62)"></div>
            <div style="display:flex;justify-content:space-between;margin-top:10px" class="hd-sub hd-mono"><span>10</span><span>50</span><span>90</span></div>
          </div>
          <div class="rp-skills">
            ${sk("Speaking", "B2", 64, "#D9713D", .3)}${sk("Listening", "B2", 68, "#6E9660", .4)}${sk("Reading", "C1", 76, "#E0AA52", .5)}${sk("Writing", "B1", 55, "#D98F72", .6)}
          </div>
        </div>
        <div class="hd-card rp-side p" ${d(.8)}>
          <div style="display:flex;align-items:center;gap:8px"><span class="hd-ai" style="font-size:14px">✦ Spica AI summary</span></div>
          <h5>Strengths</h5><p>Clear answers with good detail. You follow long recordings and pick out key facts.</p>
          <h5>Work on</h5><p>Writing: link your ideas and keep tenses consistent. Your study plan starts with business emails.</p>
          <span class="hd-chip" style="align-self:flex-start;margin-top:auto;background:#A95F43;color:#fff">Open study plan →</span>
        </div>`;
    },
    progress() {
      // levels rising A1 → C1 over nine months (y: A1 at bottom)
      const pts = [[40, 258], [160, 228], [280, 200], [400, 172], [520, 130], [640, 104], [760, 78]];
      const path = pts.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join(" ");
      const bands = LV.map((l, i) => `<g><rect x="30" y="${280 - (i + 1) * 45}" width="760" height="45" fill="${i % 2 ? "#FBF7EE" : "#fff"}"/><text x="0" y="${280 - i * 45 - 22.5}" font-size="12" fill="#9A8C76" font-family="IBM Plex Mono" dominant-baseline="middle">${l}</text></g>`).join("");
      const months = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"];
      return `
        <div class="hd-card pg-chart u">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div><div class="hd-t" style="font-size:18px">Your English level over time</div><div class="hd-sub">Placement, practice and mock tests on one 10–90 scale</div></div><span class="hd-chip" style="background:#E3EAD9;color:#4A6D3F">A1 → C1</span></div>
          <svg width="100%" viewBox="0 0 800 330">
            ${bands}
            <defs><linearGradient id="hdArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A95F43" stop-opacity=".22"/><stop offset="1" stop-color="#A95F43" stop-opacity="0"/></linearGradient></defs>
            <path d="${path} L760 280 L40 280 Z" fill="url(#hdArea)" style="animation:hdUp 1s ease-out .8s both"/>
            <path d="${path}" fill="none" stroke="#A95F43" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1000" stroke-dashoffset="1000" style="animation:hdDraw 2s cubic-bezier(.4,0,.2,1) .3s forwards"/>
            ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5.5" fill="#fff" stroke="#A95F43" stroke-width="2.5" class="p" style="animation-delay:${.4 + i * .27}s;transform-origin:${p[0]}px ${p[1]}px"/>`).join("")}
            <g class="p" style="animation-delay:2.3s;transform-origin:760px 40px"><rect x="680" y="22" width="110" height="26" rx="13" fill="#4A6D3F"/><text x="735" y="39" font-size="12" fill="#fff" text-anchor="middle" font-family="Outfit" font-weight="600">Certified C1</text></g>
            ${months.map((m, i) => `<text x="${40 + i * 120}" y="302" font-size="12" fill="#9A8C76" text-anchor="middle">${m}</text>`).join("")}
          </svg>
        </div>
        <div class="pg-side">
          ${[["A1", "Free placement test", "Level by skill + study plan", .3], ["A2", "Practice: every question type", "Feedback after each answer", .5], ["B1", "Mock test 1", "Timed, like the real test", .7], ["B2", "Mock test 2", "Ready for the proctored test", .9], ["C1", "Proctored certificate", "Code + QR code anyone can check", 1.1]].map(([l, t, s, dl], i) => `<div class="hd-card pg-ms u" ${d(dl)}><i style="${i === 4 ? "background:#4A6D3F;color:#fff" : ""}">${l}</i><div><div class="hd-t" style="font-size:14.5px">${t}</div><div class="hd-sub" style="font-size:12.5px">${s}</div></div></div>`).join("")}
        </div>`;
    },
    candidates() {
      const st = {
        ok: ['Meets B2', "#E3EAD9", "#4A6D3F"], low: ['Below B2', "#F3EBD8", "#6B5F4F"],
        flag: ['Flag · person reviewing', "#F3E3C3", "#8A5A12"], inv: ['Invited · 2 days left', "#fff", "#6B5F4F"],
      };
      const rows = [
        ["PR", "Priya Raman", "Manila", "B2", "C1", "B2", "B1", "ok"],
        ["JM", "Jonas Meyer", "Berlin", "B1", "B2", "B1", "B1", "low"],
        ["AL", "Ana López", "Bogotá", "C1", "C1", "C1", "B2", "ok"],
        ["KT", "Kenji Tanaka", "Osaka", "B2", "B2", "B1", "B2", "flag"],
        ["SO", "Sara Okafor", "Lagos", "B2", "B2", "B2", "B2", "ok"],
        ["DN", "David Nguyen", "Hanoi", "–", "–", "–", "–", "inv"],
      ];
      return `
        <div class="cd-main">
          <div style="display:flex;justify-content:space-between;align-items:center" class="u"><div><div class="hd-t" style="font-size:20px">Customer Support · Voice</div><div class="hd-sub">Speaking &amp; Listening test · minimum B2 speaking · invited from a spreadsheet</div></div><div style="display:flex;gap:8px"><span class="hd-chip">Public job link</span><span class="hd-chip" style="background:#A95F43;color:#fff">+ Invite candidates</span></div></div>
          <div class="cd-stats">
            ${[["Invited", 200], ["Completed", 164], ["Meet B2", 97], ["Flags reviewed by a person", 6]].map(([l, v], i) => `<div class="hd-card cd-stat p" ${d(.15 + i * .1)}><span class="hd-sub">${l}</span><b data-count="${v}">0</b></div>`).join("")}
          </div>
          <div class="hd-card cd-tbl u" ${d(.4)}>
            <div class="cd-r h"><span></span><span>Candidate</span><span>Location</span><span>Speak</span><span>Listen</span><span>Read</span><span>Write</span><span>Result</span></div>
            ${rows.map((r, i) => `<div class="cd-r u" ${d(.55 + i * .12)}><span class="cd-av">${r[0]}</span><span style="font-weight:500">${r[1]}</span><span class="hd-sub">${r[2]}</span>${r.slice(3, 7).map((x) => `<span class="hd-lv" style="justify-self:start">${x}</span>`).join("")}<span class="cd-st" style="background:${st[r[7]][1]};color:${st[r[7]][2]};${r[7] === "inv" ? "box-shadow:inset 0 0 0 1px #EDE4D2" : ""}">${st[r[7]][0]}</span></div>`).join("")}
          </div>
        </div>`;
    },
    verify() {
      return `
        <div class="hd-card vf-cert p">
          <div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div class="vf-wm">Spica</div><div class="hd-sub" style="margin-top:8px;letter-spacing:.08em;text-transform:uppercase;font-size:12px">Certificate of English · Proctored</div></div>${qr(96)}</div>
          <div style="display:flex;justify-content:space-between;align-items:flex-end">
            <div><div class="hd-t" style="font-size:28px">Alex Morgan</div><div class="hd-sub" style="font-size:14px">English 4 Skills Essentials</div><div style="display:flex;gap:6px;margin-top:12px">${["S B2", "L B2", "R C1", "W B2"].map((x) => `<span class="hd-chip" style="background:#fff;box-shadow:inset 0 0 0 1px #EDE4D2">${x}</span>`).join("")}</div></div>
            <div style="text-align:right"><div class="vf-big">B2</div><div class="hd-mono" style="margin-top:8px">SPC-4821</div></div>
          </div>
        </div>
        <div class="vf-side">
          <div class="hd-card u" style="padding:20px;display:flex;flex-direction:column;gap:12px;animation-delay:.2s">
            <div><div class="hd-t" style="font-size:18px">Verify a certificate</div><div class="hd-sub">Free. No account needed.</div></div>
            <div class="vf-in"><div class="vf-field hd-mono"><span>SPC-4821</span></div><div class="vf-btn">Verify</div></div>
          </div>
          <div class="vf-ok p" ${d(1.8)}><i>${tick}</i><div><div class="hd-t" style="font-size:18px;color:#4A6D3F">Valid</div><div class="hd-sub">This certificate is genuine and in date.</div></div></div>
          <div class="hd-card vf-rows u" style="padding:6px 18px;animation-delay:2.1s">
            <div><span>Issued</span><span>2 Dec 2026</span></div>
            <div><span>Valid until</span><span>2 Dec 2027</span></div>
            <div><span>Test</span><span>Proctored · ID checked</span></div>
            <div style="border:0"><span>Status</span><span style="color:#4A6D3F;font-weight:600">Valid</span></div>
          </div>
        </div>`;
    },
  };

  class HeroDemo {
    constructor(host) {
      this.host = host;
      this.i = 0;
      this.auto = true;
      this.timer = 0;
      this.remaining = TAB_MS;
      this.started = 0;
      this.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    mount() {
      this.host.innerHTML = `<style>${CSS}</style>
        <div class="hd"><div class="hd-win"><div class="hd-app">
          <div class="hd-chrome"><span class="hd-dots"><i></i><i></i><i></i></span><span class="hd-url">spica.edstellar.com/app</span><span style="width:46px"></span></div>
          <div class="hd-tabs" role="tablist" aria-label="Spica demo">
            ${TABS.map((t, i) => `<button class="hd-tab" role="tab" aria-selected="false" data-i="${i}" tabindex="-1">${ICON[t.key]}<span>${t.label}</span><span class="hd-bar"></span></button>`).join("")}
          </div>
          <div class="hd-view" role="tabpanel"></div>
        </div></div></div>`;
      this.root = this.host.querySelector(".hd");
      this.view = this.host.querySelector(".hd-view");
      this.tabs = [...this.host.querySelectorAll(".hd-tab")];
      this.root.style.setProperty("--ms", TAB_MS + "ms");

      this.tabs.forEach((b) => {
        b.addEventListener("click", () => { this.auto = false; clearTimeout(this.timer); this.show(+b.dataset.i); });
        b.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const n = (+b.dataset.i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
          this.auto = false; clearTimeout(this.timer); this.show(n); this.tabs[n].focus();
        });
      });
      const bar = this.host.querySelector(".hd-tabs");
      bar.addEventListener("mouseenter", () => this.pause());
      bar.addEventListener("mouseleave", () => this.resume());

      this.scale();
      new ResizeObserver(() => this.scale()).observe(this.host);
      this.show(0, false);
    }

    scale() {
      const w = this.host.clientWidth;
      if (!w) return;
      const s = Math.min(1.12, w / W);
      this.root.style.transform = `scale(${s})`;
      this.host.style.height = H * s + "px";
    }

    start() {
      if (this.reduce) { this.auto = false; return; }
      this.show(0);
    }

    show(i, run = true) {
      this.i = i;
      this.tabs.forEach((t, j) => {
        const on = j === i;
        t.classList.toggle("on", on);
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        const b = t.querySelector(".hd-bar");
        b.className = "hd-bar";
        if (on && this.auto && run) { void b.offsetWidth; b.classList.add("run"); }
        else if (on) b.classList.add("full");
      });
      this.view.innerHTML = VIEWS[TABS[i].key]();
      this.counters();
      if (this.auto && run) this.schedule(TAB_MS);
    }

    schedule(ms) {
      clearTimeout(this.timer);
      this.remaining = ms;
      this.started = performance.now();
      this.timer = setTimeout(() => this.show((this.i + 1) % TABS.length), ms);
    }

    pause() {
      if (!this.auto || this.paused) return;
      this.paused = true;
      clearTimeout(this.timer);
      this.remaining = Math.max(0, this.remaining - (performance.now() - this.started));
      this.root.classList.add("hd-paused");
    }

    resume() {
      if (!this.auto || !this.paused) return;
      this.paused = false;
      this.root.classList.remove("hd-paused");
      this.schedule(this.remaining);
    }

    counters() {
      this.view.querySelectorAll("[data-count]").forEach((el) => {
        const to = +el.dataset.count;
        if (this.reduce) { el.textContent = to; return; }
        const t0 = performance.now() + 300, dur = 1100;
        const step = (now) => {
          const k = Math.min(1, Math.max(0, (now - t0) / dur));
          el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1 && el.isConnected) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }
  }

  window.HeroDemo = HeroDemo;
})();
