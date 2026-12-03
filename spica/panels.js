/*
 * Spica story illustrations: one 488 x 488 glass card per step.
 * Each entry is { css, html }. main.js injects a fresh copy on every switch,
 * so the CSS keyframe intros (staggered delays) replay from t=0.
 * Names, scores and codes are sample data for illustration only.
 */
(() => {
  const SPARK = "M 9.992 0 C 10.262 0.007 10.476 0.228 10.494 0.498 C 10.74 4.234 13.727 7.221 17.463 7.466 C 17.738 7.485 17.962 7.706 17.962 7.982 L 17.962 10.09 L 17.948 10.09 C 17.897 10.311 17.699 10.478 17.463 10.493 C 13.727 10.739 10.74 13.726 10.494 17.462 C 10.477 17.717 10.285 17.925 10.038 17.955 L 10.038 17.961 L 7.983 17.961 C 7.707 17.961 7.486 17.737 7.467 17.462 C 7.222 13.726 4.235 10.739 0.499 10.493 C 0.263 10.478 0.065 10.311 0.014 10.09 L 0 10.09 L 0 7.982 C 0 7.706 0.224 7.485 0.499 7.466 C 4.235 7.221 7.222 4.234 7.467 0.498 C 7.485 0.228 7.7 0.007 7.969 0 L 9.992 0 Z";
  const spark = (s = 14) => `<svg width="${s}" height="${s}" viewBox="0 0 18 18" class="sp-spark"><path d="${SPARK}" fill="url(#spAiGrad)"/></svg>`;
  const GRAD_DEFS = `<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="spAiGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A95F43"/><stop offset="1" stop-color="#E0AA52"/></linearGradient></defs></svg>`;

  // deterministic QR-like pattern (illustration, not a real code)
  function qr(size = 84, n = 21) {
    let seed = 4821; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const c = size / n; let r = "";
    const finder = (x, y) => `<rect x="${x * c}" y="${y * c}" width="${7 * c}" height="${7 * c}" fill="#2E2419"/><rect x="${(x + 1) * c}" y="${(y + 1) * c}" width="${5 * c}" height="${5 * c}" fill="#fff"/><rect x="${(x + 2) * c}" y="${(y + 2) * c}" width="${3 * c}" height="${3 * c}" fill="#2E2419"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > 0.52) r += `<rect x="${(x * c).toFixed(2)}" y="${(y * c).toFixed(2)}" width="${c.toFixed(2)}" height="${c.toFixed(2)}" fill="#2E2419"/>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${r}${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</svg>`;
  }

  const BASE = `
  .sp{position:relative;width:488px;height:488px;border-radius:16px;background:rgba(253,251,246,.5);box-shadow:inset 0 0 0 .5px rgba(255,255,255,.3),0 0 0 .5px rgba(255,255,255,.3),inset -2px -2px 4px 0 rgba(0,0,0,.05),inset 2px 2px 2px 0 #fff,0 8px 40px 0 rgba(46,36,25,.14);padding:4px;box-sizing:border-box;font-family:Inter,'Segoe UI',Helvetica,Arial,sans-serif;color:#2E2419;-webkit-font-smoothing:antialiased}
  .sp *{box-sizing:border-box}
  .sp-in{position:relative;height:480px;border-radius:12px;background:#fff;padding:16px;display:flex;flex-direction:column;gap:12px;overflow:hidden}
  .sp-h{display:flex;align-items:center;justify-content:space-between;gap:8px;animation:spUp .45s ease-out both}
  .sp-t{font-family:Outfit,Inter,sans-serif;font-weight:600;font-size:15px;letter-spacing:-.01em}
  .sp-sub{font-size:12px;color:#6B5F4F}
  .sp-chip{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:100px;font-size:11.5px;font-weight:500;background:#F3EBD8;color:#2E2419;white-space:nowrap}
  .sp-mono{font-family:'IBM Plex Mono',Consolas,monospace}
  .sp-card{border-radius:10px;box-shadow:inset 0 0 0 1px #EDE4D2;padding:12px;background:#fff}
  .sp-ai{font-family:Outfit,Inter,sans-serif;font-size:12.5px;font-weight:600;background:linear-gradient(90deg,#A95F43,#E0AA52,#A95F43);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:spShimmer 2.2s linear infinite}
  .sp-spark{display:block;flex:0 0 auto;animation:spFlip 2.6s ease-in-out infinite}
  .sp-lv{font-family:Outfit,Inter,sans-serif;font-weight:700;font-size:12px;padding:2px 7px;border-radius:6px;background:#F3EBD8}
  @keyframes spUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  @keyframes spPop{from{opacity:0;transform:translateY(8px) scale(.95)}to{opacity:1;transform:none}}
  @keyframes spFade{from{opacity:0}to{opacity:1}}
  @keyframes spShimmer{0%{background-position:200% 50%}100%{background-position:0% 50%}}
  @keyframes spFlip{0%,30%{transform:rotate(0)}62%,100%{transform:rotate(360deg)}}
  @keyframes spGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  @keyframes spRise{from{transform:scaleY(0)}to{transform:scaleY(1)}}
  @keyframes spOut{0%,80%{opacity:1}100%{opacity:0;height:0;margin:0;padding:0}}
  `;

  /* ---------------- 1 · Measure ---------------- */
  const wave = Array.from({ length: 46 }, (_, i) => {
    const h = 18 + Math.round(Math.abs(Math.sin(i * 1.7) * 26 + Math.cos(i * .6) * 10));
    return `<i style="height:${h}px;animation-delay:${(i % 9) * -0.13}s"></i>`;
  }).join("");
  const skill = (name, lv, val, col, d) => `<div class="m-row" style="animation-delay:${d}s"><span class="m-name">${name}</span><span class="m-bar"><b style="width:${((val - 10) / 80 * 100).toFixed(1)}%;background:${col};animation-delay:${d + .1}s"></b></span><span class="m-val sp-mono">${val}</span><span class="sp-lv">${lv}</span></div>`;
  const measure = {
    css: BASE + `
    .m-rec{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#6B5F4F}
    .m-rec::before{content:"";width:8px;height:8px;border-radius:50%;background:#B4523F;animation:mBlink 1s steps(2) infinite}
    @keyframes mBlink{50%{opacity:.25}}
    .m-q{animation:spUp .45s ease-out .15s both;background:#FDFBF6;box-shadow:inset 0 0 0 1px #EDE4D2}
    .m-q p{margin:0;font-family:Outfit,Inter,sans-serif;font-size:18px;line-height:1.35;font-weight:500}
    .m-q small{display:block;margin-bottom:6px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#8F4D34;font-weight:600}
    .m-wave{display:flex;align-items:center;justify-content:center;gap:3px;height:64px;border-radius:10px;background:linear-gradient(90deg,rgba(217,113,61,.08),rgba(224,170,82,.12));animation:spFade .4s ease-out .4s both, mWaveOut .4s ease-in 2.2s forwards}
    .m-wave i{display:block;width:4px;border-radius:3px;background:#D9713D;animation:mBar .9s ease-in-out infinite alternate;transform-origin:center}
    @keyframes mBar{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
    @keyframes mWaveOut{to{opacity:.35;filter:grayscale(1)}}
    .m-think{display:flex;align-items:center;gap:8px;animation:spUp .4s ease-out 1.9s both, spOut .5s ease-in 3.1s forwards}
    .m-res{animation:spPop .5s cubic-bezier(.34,1.3,.5,1) 3.2s both;display:flex;flex-direction:column;gap:9px}
    .m-head{display:flex;justify-content:space-between;align-items:center}
    .m-row{display:grid;grid-template-columns:72px 1fr 26px 30px;align-items:center;gap:8px;font-size:12.5px;animation:spUp .4s ease-out both}
    .m-name{color:#6B5F4F}
    .m-bar{height:8px;border-radius:6px;background:#F3EBD8;overflow:hidden}
    .m-bar b{display:block;height:100%;border-radius:6px;transform-origin:left;animation:spGrow .8s cubic-bezier(.2,.7,.3,1) both}
    .m-val{font-size:12px;text-align:right;color:#2E2419}
    .m-scale{display:flex;justify-content:space-between;font-size:10px;color:#9A8C76;padding:0 66px 0 74px}
    `,
    html: `<div class="sp">${GRAD_DEFS}<div class="sp-in">
      <div class="sp-h"><div><div class="sp-t">Speaking · Task 4 of 12</div><div class="sp-sub">English 4 Skills Essentials</div></div><span class="m-rec sp-mono">01:24</span></div>
      <div class="sp-card m-q"><small>Describe</small><p>Tell us about a time you helped a customer solve a difficult problem.</p></div>
      <div class="m-wave">${wave}</div>
      <div class="m-think">${spark()}<span class="sp-ai">Spica AI is scoring content and language…</span></div>
      <div class="sp-card m-res">
        <div class="m-head"><span class="sp-t" style="font-size:14px">Your levels</span><span class="sp-chip">Overall&nbsp;<b>B2</b></span></div>
        ${skill("Speaking", "B2", 64, "#D9713D", 3.4)}
        ${skill("Listening", "B2", 68, "#6E9660", 3.5)}
        ${skill("Reading", "C1", 76, "#E0AA52", 3.6)}
        ${skill("Writing", "B1", 52, "#D98F72", 3.7)}
        <div class="m-scale sp-mono"><span>10</span><span>50</span><span>90</span></div>
      </div>
    </div></div>`,
  };

  /* ---------------- 2 · Improve ---------------- */
  const task = (label, meta, state, d) => {
    const ico = state === "done"
      ? `<span class="i-ico i-done" style="animation-delay:${d + .25}s"><svg width="12" height="12" viewBox="0 0 12 12"><path d="m2.5 6.2 2.2 2.2 4.8-4.9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`
      : state === "now" ? `<span class="i-ico i-now"></span>` : `<span class="i-ico i-lock"></span>`;
    return `<div class="i-task ${state}" style="animation-delay:${d}s">${ico}<div><div class="i-l">${label}</div><div class="sp-sub">${meta}</div></div>${state === "now" ? '<span class="sp-chip" style="margin-left:auto;background:#E3EAD9;color:#4A6D3F">Continue</span>' : ""}</div>`;
  };
  const improve = {
    css: BASE + `
    .i-top{display:flex;gap:12px;align-items:center;animation:spUp .45s ease-out both}
    .i-ring{position:relative;width:62px;height:62px;flex:0 0 auto}
    .i-ring svg{transform:rotate(-90deg)}
    .i-ring circle.p{stroke-dasharray:170;stroke-dashoffset:170;animation:iRing 1.4s cubic-bezier(.2,.7,.3,1) .3s forwards}
    @keyframes iRing{to{stroke-dashoffset:65}}
    .i-ring span{position:absolute;inset:0;display:grid;place-items:center;font-family:Outfit,sans-serif;font-weight:600;font-size:14px}
    .i-list{display:flex;flex-direction:column;gap:6px}
    .i-task{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;box-shadow:inset 0 0 0 1px #EDE4D2;animation:spUp .4s ease-out both}
    .i-task.now{box-shadow:inset 0 0 0 1.5px #4A6D3F;background:#F7FAF4}
    .i-task.lock{opacity:.6}
    .i-l{font-size:13px;font-weight:500}
    .i-ico{flex:0 0 auto;width:20px;height:20px;border-radius:50%;display:grid;place-items:center}
    .i-done{background:#4A6D3F;animation:spPop .35s ease-out both}
    .i-now{box-shadow:inset 0 0 0 2px #4A6D3F;background:radial-gradient(circle,#4A6D3F 0 4px,transparent 5px)}
    .i-lock{box-shadow:inset 0 0 0 1.5px #C9BBA0}
    .i-fb{animation:spPop .5s cubic-bezier(.34,1.3,.5,1) 1.5s both;background:linear-gradient(135deg,rgba(169,95,67,.08),rgba(224,170,82,.10));box-shadow:inset 0 0 0 1px rgba(169,95,67,.25)}
    .i-fb p{margin:6px 0 0;font-size:12.5px;line-height:1.5}
    .i-fb mark{background:rgba(224,170,82,.35);border-radius:3px;padding:0 2px;color:inherit}
    .i-mock{display:flex;align-items:center;gap:12px;animation:spUp .45s ease-out 2.1s both}
    .i-mock svg path.l{stroke-dasharray:300;stroke-dashoffset:300;animation:iDraw 1.2s ease-out 2.3s forwards}
    @keyframes iDraw{to{stroke-dashoffset:0}}
    `,
    html: `<div class="sp">${GRAD_DEFS}<div class="sp-in">
      <div class="i-top">
        <div class="i-ring"><svg width="62" height="62" viewBox="0 0 62 62"><circle cx="31" cy="31" r="27" fill="none" stroke="#F3EBD8" stroke-width="6"/><circle class="p" cx="31" cy="31" r="27" fill="none" stroke="#4A6D3F" stroke-width="6" stroke-linecap="round"/></svg><span>62%</span></div>
        <div><div class="sp-t">Your study plan</div><div class="sp-sub">Writing · from B1 to B2 · 3 weeks left</div></div>
      </div>
      <div class="i-list">
        ${task("Reply to a customer complaint", "Business email · feedback ready", "done", .2)}
        ${task("Linking words: however, although", "Grammar in context · 12 questions", "done", .3)}
        ${task("Describe a chart in 60 seconds", "Speaking practice · 3 tries left", "now", .4)}
        ${task("Timed mock test", "45 min · unlocks after practice", "lock", .5)}
      </div>
      <div class="sp-card i-fb">
        <div style="display:flex;align-items:center;gap:7px">${spark()}<span class="sp-ai">Feedback on your email</span></div>
        <p>Clear structure and polite tone. Use <mark>however</mark> to contrast your two points, and keep the past tense in line 3: <mark>we sent</mark>, not “we send”.</p>
      </div>
      <div class="sp-card i-mock">
        <div style="flex:1"><div class="sp-t" style="font-size:13.5px">Mock test scores</div><div class="sp-sub">Writing, on the 10–90 scale</div></div>
        <svg width="150" height="48" viewBox="0 0 150 48"><path class="l" d="M6 38 L52 30 L98 22 L144 10" fill="none" stroke="#4A6D3F" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><g fill="#4A6D3F"><circle cx="6" cy="38" r="3.5"/><circle cx="52" cy="30" r="3.5"/><circle cx="98" cy="22" r="3.5"/><circle cx="144" cy="10" r="3.5"/></g></svg>
        <span class="sp-mono" style="font-size:12px">48 → 61</span>
      </div>
    </div></div>`,
  };

  /* ---------------- 3 · Certify ---------------- */
  const certify = {
    css: BASE + `
    .c-cert{position:relative;border-radius:10px;padding:18px 18px 16px;background:radial-gradient(120% 120% at 100% 0%,rgba(224,170,82,.32),transparent 55%),linear-gradient(150deg,#FDFBF6,#F3EBD8);box-shadow:inset 0 0 0 1px rgba(169,95,67,.35),inset 0 0 0 6px #FDFBF6,inset 0 0 0 7px rgba(169,95,67,.2);animation:spPop .55s cubic-bezier(.34,1.25,.5,1) .1s both}
    .c-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
    .c-wm{font-family:'Playfair Display',Georgia,serif;font-weight:700;font-size:20px;line-height:1}
    .c-kind{font-family:Outfit,sans-serif;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#6B5F4F}
    .c-name{margin:14px 0 2px;font-family:Outfit,sans-serif;font-weight:600;font-size:20px}
    .c-big{font-family:Outfit,sans-serif;font-weight:700;font-size:46px;line-height:1;color:#8F4D34;letter-spacing:-.03em}
    .c-sk{display:flex;gap:5px;margin-top:10px}
    .c-sk span{font-size:10.5px;padding:2px 6px;border-radius:5px;background:#fff;box-shadow:inset 0 0 0 1px #EDE4D2}
    .c-qr{background:#fff;padding:5px;border-radius:6px;box-shadow:0 0 0 1px #EDE4D2;animation:spFade .5s ease-out .5s both}
    .c-ver{display:flex;flex-direction:column;gap:8px;animation:spUp .45s ease-out .9s both}
    .c-in{display:flex;gap:8px}
    .c-field{flex:1;height:36px;border-radius:8px;box-shadow:inset 0 0 0 1px #D8CBB0;background:#FDFBF6;display:flex;align-items:center;padding:0 10px;font-size:13px;overflow:hidden;white-space:nowrap}
    .c-field span{display:inline-block;overflow:hidden;width:0;animation:cType 1s steps(8) 1.2s forwards}
    .c-field::after{content:"";width:1.5px;height:16px;background:#2E2419;margin-left:1px;animation:cCaret 1s steps(2) infinite}
    @keyframes cType{to{width:8ch}}
    @keyframes cCaret{50%{opacity:0}}
    .c-btn{height:36px;padding:0 14px;border-radius:100px;background:#A95F43;color:#fff;font-family:Outfit,sans-serif;font-weight:500;font-size:13px;display:grid;place-items:center}
    .c-ok{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:#E3EAD9;animation:spPop .45s cubic-bezier(.34,1.3,.5,1) 2.5s both}
    .c-ok b{font-family:Outfit,sans-serif;font-weight:600;color:#4A6D3F;font-size:14px}
    .c-ok i{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:#4A6D3F;display:grid;place-items:center}
    .c-share{display:flex;gap:6px;animation:spUp .4s ease-out 3s both}
    `,
    html: `<div class="sp">${GRAD_DEFS}<div class="sp-in">
      <div class="c-cert">
        <div class="c-row"><div><div class="c-wm">Spica</div><div class="c-kind" style="margin-top:6px">Certificate of English · Proctored</div></div><div class="c-qr">${qr(70)}</div></div>
        <div class="c-row" style="align-items:flex-end">
          <div><div class="c-name">Alex Morgan</div><div class="sp-sub">English 4 Skills Essentials</div>
            <div class="c-sk"><span>S&nbsp;B2</span><span>L&nbsp;B2</span><span>R&nbsp;C1</span><span>W&nbsp;B2</span></div></div>
          <div style="text-align:right"><div class="c-big">B2</div><div class="sp-mono" style="font-size:11.5px;margin-top:6px">SPC-4821</div></div>
        </div>
      </div>
      <div class="c-ver">
        <div class="sp-t" style="font-size:13.5px">Verify a certificate</div>
        <div class="c-in"><div class="c-field sp-mono"><span>SPC-4821</span></div><div class="c-btn">Verify</div></div>
      </div>
      <div class="c-ok"><i><svg width="12" height="12" viewBox="0 0 12 12"><path d="m2.5 6.2 2.2 2.2 4.8-4.9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i><div><b>Valid</b><div class="sp-sub">Issued 2 Dec 2026 · valid until 2 Dec 2027</div></div></div>
      <div class="c-share"><span class="sp-chip">Add to LinkedIn</span><span class="sp-chip">Copy share link</span><span class="sp-chip">Download PDF</span></div>
    </div></div>`,
  };

  /* ---------------- 4 · Hire ---------------- */
  const cand = (ini, name, s, l, status, d) => {
    const st = {
      ok: `<span class="h-st" style="background:#E3EAD9;color:#4A6D3F">Meets B2</span>`,
      low: `<span class="h-st" style="background:#F3EBD8;color:#6B5F4F">Below B2</span>`,
      flag: `<span class="h-st" style="background:#F3E3C3;color:#8A5A12">Flag · in review</span>`,
      wait: `<span class="h-st" style="background:#fff;box-shadow:inset 0 0 0 1px #EDE4D2;color:#6B5F4F">Invited</span>`,
    }[status];
    return `<div class="h-row" style="animation-delay:${d}s"><span class="h-av">${ini}</span><span class="h-n">${name}</span><span class="sp-lv">${s}</span><span class="sp-lv">${l}</span>${st}</div>`;
  };
  const hire = {
    css: BASE + `
    .h-job{animation:spUp .45s ease-out .1s both;display:flex;flex-direction:column;gap:8px;background:#FDFBF6}
    .h-chips{display:flex;gap:6px;flex-wrap:wrap}
    .h-tbl{display:flex;flex-direction:column}
    .h-th,.h-row{display:grid;grid-template-columns:26px 1fr 34px 34px 112px;align-items:center;gap:8px;padding:6px 4px;font-size:12.5px}
    .h-th{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#9A8C76;border-bottom:1px solid #EDE4D2;animation:spFade .4s ease-out .4s both}
    .h-row{border-bottom:1px solid #F3EDE0;animation:spUp .4s ease-out both}
    .h-av{width:26px;height:26px;border-radius:50%;background:#F6D6C2;display:grid;place-items:center;font-family:Outfit,sans-serif;font-weight:600;font-size:10.5px}
    .h-n{font-weight:500}
    .h-st{justify-self:start;font-size:11px;font-weight:500;padding:3px 8px;border-radius:100px;white-space:nowrap}
    .h-foot{margin-top:auto;flex:0 0 auto;display:flex;justify-content:space-between;align-items:center;animation:spPop .45s ease-out 2.1s both;padding:10px 12px;border-radius:10px;background:#2E2419;color:#F4E9D6}
    .h-foot b{font-family:Outfit,sans-serif;font-weight:600}
    .h-foot span.go{font-size:12px;padding:5px 10px;border-radius:100px;background:#A95F43;color:#fff}
    `,
    html: `<div class="sp">${GRAD_DEFS}<div class="sp-in">
      <div class="sp-card h-job">
        <div class="sp-h" style="animation:none"><div><div class="sp-t">Customer Support · Voice</div><div class="sp-sub">Speaking &amp; Listening test · 20–35 min</div></div><span class="sp-chip" style="background:#A95F43;color:#fff">Min. B2</span></div>
        <div class="h-chips"><span class="sp-chip">✉ Email invites</span><span class="sp-chip">⊞ 200 from spreadsheet</span><span class="sp-chip">🔗 Public job link</span></div>
      </div>
      <div class="h-tbl">
        <div class="h-th"><span></span><span>Candidate</span><span>S</span><span>L</span><span>Result</span></div>
        ${cand("PR", "Priya R.", "B2", "C1", "ok", .6)}
        ${cand("JM", "Jonas M.", "B1", "B2", "low", .75)}
        ${cand("AL", "Ana L.", "C1", "C1", "ok", .9)}
        ${cand("KT", "Kenji T.", "B2", "B2", "flag", 1.05)}
        ${cand("SO", "Sara O.", "B2", "B2", "ok", 1.2)}
        ${cand("DN", "David N.", "–", "–", "wait", 1.35)}
      </div>
      <div class="h-foot"><div><b>3 ready to interview</b><div style="font-size:11.5px;color:#B8A98F">Proctored results · one flag with a reviewer</div></div><span class="go">Shortlist</span></div>
    </div></div>`,
  };

  /* ---------------- 5 · Train ---------------- */
  const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const pair = (team, a, b, d) => `<div class="t-grp"><div class="t-bars"><span class="t-b t-before" style="height:${a * 30}px;animation-delay:${d}s"><em>${LV[a - 1]}</em></span><span class="t-b t-after" style="height:${b * 30}px;animation-delay:${d + .5}s"><em>${LV[b - 1]}</em></span></div><span class="t-team">${team}</span></div>`;
  const train = {
    css: BASE + `
    .t-kpis{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;animation:spUp .45s ease-out .1s both}
    .t-kpi{padding:10px;border-radius:10px;box-shadow:inset 0 0 0 1px #EDE4D2}
    .t-kpi b{display:block;font-family:Outfit,sans-serif;font-weight:600;font-size:20px;letter-spacing:-.02em}
    .t-chart{position:relative;flex:1;display:flex;flex-direction:column;animation:spFade .4s ease-out .3s both}
    .t-grid{position:absolute;left:24px;right:0;top:0;bottom:24px;background:repeating-linear-gradient(to top,#F3EDE0 0 1px,transparent 1px 30px)}
    .t-y{position:absolute;left:0;top:0;bottom:24px;width:22px;font-size:9.5px;color:#9A8C76;font-family:'IBM Plex Mono',monospace}.t-y span{position:absolute;left:0;transform:translateY(50%)}
    .t-plot{position:relative;margin-left:24px;flex:1;display:flex;justify-content:space-around;align-items:flex-end;padding-top:20px}
    .t-grp{display:flex;flex-direction:column;align-items:center;gap:6px}
    .t-bars{display:flex;align-items:flex-end;gap:5px}
    .t-b{position:relative;width:26px;border-radius:6px 6px 2px 2px;transform-origin:bottom;animation:spRise .8s cubic-bezier(.2,.7,.3,1) both}
    .t-b em{position:absolute;top:-17px;left:50%;transform:translateX(-50%);font-style:normal;font-family:Outfit,sans-serif;font-weight:600;font-size:10px}
    .t-before{background:#EADFC4}
    .t-after{background:linear-gradient(180deg,#C97C5C,#A95F43)}
    .t-team{font-size:11.5px;line-height:18px;color:#6B5F4F}
    .t-leg{display:flex;gap:14px;font-size:11.5px;color:#6B5F4F;animation:spFade .4s ease-out 1.6s both}
    .t-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
    `,
    html: `<div class="sp">${GRAD_DEFS}<div class="sp-in">
      <div class="sp-h"><div><div class="sp-t">Team progress</div><div class="sp-sub">Placement test vs. after 12 weeks · same 10–90 scale</div></div><span class="sp-chip">Your teams ▾</span></div>
      <div class="t-kpis">
        <div class="t-kpi"><span class="sp-sub">Average level</span><b>B1 → B2</b></div>
        <div class="t-kpi"><span class="sp-sub">On a study plan</span><b>186</b></div>
        <div class="t-kpi"><span class="sp-sub">Certified</span><b>42</b></div>
      </div>
      <div class="t-chart">
        <div class="t-grid"></div>
        <div class="t-y">${LV.map((l, i) => `<span style="bottom:${(i + 1) * 30}px">${l}</span>`).join("")}</div>
        <div class="t-plot">
          ${pair("Sales", 2, 3, .5)}
          ${pair("Support", 3, 4, .65)}
          ${pair("Ops", 3, 3, .8)}
          ${pair("Finance", 4, 5, .95)}
        </div>
      </div>
      <div class="t-leg"><span><i style="background:#EADFC4"></i>Before</span><span><i style="background:#A95F43"></i>After</span><span style="margin-left:auto">Managers see only their own teams</span></div>
    </div></div>`,
  };

  window.PANELS = { measure, improve, certify, hire, train };
  window.SpicaQR = qr;
})();
