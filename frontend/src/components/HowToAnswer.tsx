import { useEffect, useRef } from "react";
import { tr } from "@/i18n/tr";

// A short silent loop on a section's intro screen (owner request 25 Nov 2026,
// after test-taker feedback): a pointer does the clicks for this question type
// (Play, microphone, typing, Next), so people know where to click before the
// clock starts. The intro has no clock, so it costs no test time. onStep(i)
// lights the matching step of "How it works" (0, 1, 2; -1 for none). People
// who turn animations off see nothing move; the numbered steps stay.

const SPEAKER =
  '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
const MIC =
  '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/></svg>';
const STOP = '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2" fill="#fff"/></svg>';
const POINTER =
  '<svg class="hta-cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l15 11-6.5 1.2L16 21l-3 1.3-3.4-6.9L4 20z" fill="#2e2419" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const WAVES = '<div class="hta-waves"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>';
const REC = '<div class="hta-rec"><span class="hta-dot"></span><span class="hta-level"><i></i><i></i><i></i><i></i><i></i></span><span class="hta-rtext"></span></div>';

type Stage = {
  el: (n: string) => HTMLElement;
  wait: (ms: number) => Promise<void>;
  step: (i: number) => void;
  clickOn: (n: string) => Promise<void>;
  press: (n: string) => void;
  listen: (on: boolean, text: string) => void;
  mic: (on: boolean) => void;
  rec: (on: boolean, html: string) => void;
  type: (n: string, text: string) => Promise<void>;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function demo(type: string): { html: () => string; run: (s: Stage) => Promise<void> } | null {
  const saved = () => `<span class="hta-saved">✓ ${esc(tr("Answer saved"))}</span>`;
  const playFirst = () => `<button class="hta-play" data-el="play">${SPEAKER}</button>${WAVES}<div class="hta-caption" data-el="cap">${esc(tr("Press Play when you are ready"))}</div>`;
  const micPart = `<button class="hta-mic" data-el="mic">${MIC}</button>${REC}`;
  const speakRun = (heardText: string, said: string) => async (s: Stage) => {
    s.step(0);
    await s.clickOn("play");
    s.listen(true, heardText);
    await s.wait(1800);
    s.listen(false, tr("This recording has been played."));
    s.step(1);
    await s.clickOn("mic");
    s.mic(true);
    s.rec(true, esc(said));
    await s.wait(1800);
    s.step(2);
    await s.clickOn("mic");
    s.mic(false);
    s.rec(false, saved());
    await s.wait(1200);
  };
  // Read the task, then speak (Open Questions, Speaking Situations, Reading (Selective)).
  const readSpeak = (text: string) => ({
    html: () => `<div class="hta-text">${esc(text)}</div>${micPart}`,
    run: async (s: Stage) => {
      s.step(0);
      await s.wait(1600);
      s.step(1);
      await s.clickOn("mic");
      s.mic(true);
      s.rec(true, esc(tr("Recording…")));
      await s.wait(2200);
      s.step(2);
      await s.clickOn("mic");
      s.mic(false);
      s.rec(false, saved());
      await s.wait(1400);
    },
  });
  // Choose one option, then Next. heard: Play first (Response Selection).
  const choose = (heard: boolean, text: string, options: string[], right: number) => ({
    html: () =>
      `${heard ? `<button class="hta-play" data-el="play">${SPEAKER}</button>${WAVES}<div class="hta-caption" data-el="cap">${esc(tr("Press Play when you are ready"))}</div>` : `<div class="hta-text">${esc(text)}</div>`}<div class="hta-opts">${options
        .map((o, i) => `<div class="hta-opt" data-el="o${i}"><span class="hta-radio"></span>${esc(o)}</div>`)
        .join("")}</div><button class="hta-next" data-el="next">${esc(tr("Next"))}</button>`,
    run: async (s: Stage) => {
      s.step(0);
      if (heard) {
        await s.clickOn("play");
        s.listen(true, tr("Listening…"));
        await s.wait(1700);
        s.listen(false, tr("This recording has been played."));
      } else await s.wait(1700);
      s.step(1);
      await s.clickOn(`o${right}`);
      s.el(`o${right}`).classList.add("sel");
      await s.wait(600);
      s.step(2);
      await s.clickOn("next");
      s.press("next");
      await s.wait(1200);
    },
  });
  // Read the task, type in the box, then Next (writing types and Typing).
  const write = (task: string, answer: string, area = true) => ({
    html: () =>
      `<div class="hta-text">${esc(task)}</div><div class="hta-box${area ? " area" : ""}" data-el="box"><span data-el="bt"></span><span class="hta-caret"></span></div><button class="hta-next" data-el="next">${esc(tr("Next"))}</button>`,
    run: async (s: Stage) => {
      s.step(0);
      await s.wait(1500);
      s.step(1);
      await s.clickOn("box");
      s.el("box").classList.add("focus");
      await s.type("bt", answer);
      await s.wait(400);
      s.step(2);
      await s.clickOn("next");
      s.press("next");
      s.el("box").classList.remove("focus");
      await s.wait(1200);
    },
  });
  switch (type) {
    case "short_answer":
    case "story_retelling":
    case "passage_comprehension":
      return { html: () => playFirst() + micPart, run: (s) => speakRun(tr("Listening…"), tr("Recording…"))(s) };
    case "open_questions":
      return readSpeak("Do you prefer working in a team or on your own? Why?");
    case "speaking_situations":
      return readSpeak("Your colleague has asked you to cover their shift on Friday, but you have plans. What do you say?");
    case "reading_selective":
      return readSpeak("Read only the second sentence. The train was late. We missed the start of the film.");
    case "response_selection":
      return choose(true, "", ["Okay, let's find a new time.", "I enjoy meetings.", "The printer is broken."], 0);
    case "reading_comprehension":
      return choose(false, "The shop is closed on Sundays. Which day can you not shop there?", ["Saturday", "Sunday", "Monday"], 1);
    case "free_writing":
      return write("What did you do last weekend?", "I visited my grandparents and we cooked lunch together.");
    case "email_writing":
      return write("Write to your manager: you need to leave early on Friday.", "Dear Ms Rao, I am writing to ask if I could leave at three o'clock on Friday…");
    case "summary_and_opinion":
      return write("Read the passage, sum up the author's view, then give your own opinion.", "The author thinks remote work saves time. I agree, because…");
    case "typing":
      return write("Type this: The meeting starts at ten.", "The meeting starts at ten.", false);
    case "reading":
      return {
        html: () => `<div class="hta-text">The library opens at nine and closes at six on weekdays.</div>${micPart}`,
        run: async (s) => {
          s.step(0);
          await s.wait(1200);
          s.step(1);
          await s.clickOn("mic");
          s.mic(true);
          s.rec(true, esc(tr("Recording…")));
          await s.wait(2200);
          s.step(2);
          await s.clickOn("mic");
          s.mic(false);
          s.rec(false, saved());
          await s.wait(1400);
        },
      };
    case "repeats":
      return { html: () => playFirst() + micPart, run: (s) => speakRun(tr("Listening…"), tr("Recording…"))(s) };
    case "sentence_builds":
      return { html: () => playFirst() + micPart, run: (s) => speakRun(tr("Listening…"), tr("Recording…"))(s) };
    case "conversations":
      return {
        html: () =>
          `<button class="hta-play" data-el="play">${SPEAKER}</button><div class="hta-turns"><div class="hta-turn" data-el="a"><b>${esc(tr("Speaker A"))}</b></div><div class="hta-turn" data-el="b"><b>${esc(tr("Speaker B"))}</b></div><div class="hta-turn" data-el="q"><b>${esc(tr("Question"))}</b></div></div>${micPart}`,
        run: async (s) => {
          s.step(0);
          await s.clickOn("play");
          for (const t of ["a", "b", "q"]) {
            s.el(t).classList.add("on");
            await s.wait(800);
            s.el(t).classList.remove("on");
          }
          s.el("play").classList.add("done");
          s.step(1);
          await s.clickOn("mic");
          s.mic(true);
          s.rec(true, esc(tr("Recording…")));
          await s.wait(1400);
          s.step(2);
          await s.clickOn("mic");
          s.mic(false);
          s.rec(false, saved());
          await s.wait(1200);
        },
      };
    case "sentence_completion":
      return {
        html: () =>
          `<div class="hta-gapline">Please <span class="hta-gap" data-el="gap"><span data-el="gt"></span><span class="hta-caret" data-el="caret"></span></span> your shoes before you go into the room.</div><button class="hta-next" data-el="next">${esc(tr("Next"))}</button>`,
        run: async (s) => {
          s.step(0);
          await s.wait(1300);
          s.step(1);
          await s.clickOn("gap");
          s.el("gap").classList.add("focus");
          await s.type("gt", "remove");
          await s.wait(500);
          s.step(2);
          await s.clickOn("next");
          s.press("next");
          s.el("gap").classList.remove("focus");
          await s.wait(1200);
        },
      };
    case "dictation":
      return {
        html: () => `${playFirst()}<div class="hta-box" data-el="box"><span data-el="bt"></span><span class="hta-caret"></span></div><button class="hta-next" data-el="next">${esc(tr("Next"))}</button>`,
        run: async (s) => {
          s.step(0);
          await s.clickOn("play");
          s.listen(true, tr("Listening…"));
          await s.wait(1700);
          s.listen(false, tr("This recording has been played."));
          s.step(1);
          await s.clickOn("box");
          s.el("box").classList.add("focus");
          await s.type("bt", "I have two sisters.");
          await s.wait(400);
          s.step(2);
          await s.clickOn("next");
          s.press("next");
          s.el("box").classList.remove("focus");
          await s.wait(1200);
        },
      };
    case "passage_reconstruction":
      return {
        html: () =>
          `<button class="hta-sbtn" data-el="sb">${esc(tr("Start reading"))}</button><div class="hta-fade hta-hide" data-el="rd"><div class="hta-text">Our hotel offers a free airport shuttle every hour. Guests who arrive late at night should call reception so that a driver can pick them up.</div><div class="hta-timer"><i data-el="tb"></i></div></div><div class="hta-fade hta-hide hta-gone hta-col" data-el="wr"><div class="hta-box area" data-el="box"><span data-el="bt"></span><span class="hta-caret"></span></div><button class="hta-next" data-el="next">${esc(tr("Next"))}</button></div>`,
        run: async (s) => {
          s.step(0);
          await s.clickOn("sb");
          s.press("sb");
          s.el("sb").classList.add("hta-gone");
          s.el("rd").classList.remove("hta-hide");
          const tb = s.el("tb");
          tb.style.transition = "none";
          tb.style.transform = "scaleX(1)";
          void tb.offsetWidth;
          tb.style.transition = "transform 2.2s linear";
          tb.style.transform = "scaleX(0)";
          await s.wait(2400);
          s.el("rd").classList.add("hta-hide");
          await s.wait(450);
          s.el("rd").classList.add("hta-gone");
          s.step(1);
          s.el("wr").classList.remove("hta-gone");
          void s.el("wr").offsetWidth;
          s.el("wr").classList.remove("hta-hide");
          await s.clickOn("box");
          s.el("box").classList.add("focus");
          await s.type("bt", "The hotel has a free shuttle to the airport every hour. If you arrive late, call reception.");
          await s.wait(300);
          s.step(2);
          await s.clickOn("next");
          s.press("next");
          s.el("box").classList.remove("focus");
          await s.wait(1200);
        },
      };
    default:
      return null;
  }
}

export function hasHowToAnswer(itemTypeId: string): boolean {
  return demo(itemTypeId) !== null;
}

export function HowToAnswer({ itemTypeId, onStep }: { itemTypeId: string; onStep?: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const stepRef = useRef(onStep);
  stepRef.current = onStep;
  useEffect(() => {
    const d = demo(itemTypeId);
    const stage = ref.current;
    if (!d || !stage) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      stage.innerHTML = d.html();
      return;
    }
    let alive = true;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const el = (n: string) => stage.querySelector(`[data-el="${n}"]`) as HTMLElement;
    const s: Stage = {
      el,
      wait: async (ms) => {
        await wait(ms);
        if (!alive) throw new Error("stopped");
      },
      step: (i) => stepRef.current?.(i),
      async clickOn(n) {
        const t = el(n);
        const c = stage.querySelector(".hta-cursor") as SVGElement | null;
        if (!t || !c) return;
        const sr = stage.getBoundingClientRect();
        const r = t.getBoundingClientRect();
        c.style.transform = `translate(${r.left - sr.left + Math.min(r.width / 2, 60)}px, ${r.top - sr.top + r.height / 2}px)`;
        await s.wait(750);
        c.classList.remove("click");
        void c.getBoundingClientRect();
        c.classList.add("click");
        await s.wait(250);
      },
      press(n) {
        const e = el(n);
        e.classList.add("pressed");
        setTimeout(() => e.classList.remove("pressed"), 180);
      },
      listen(on, text) {
        stage.querySelector(".hta-waves")?.classList.toggle("on", on);
        const cap = el("cap");
        if (cap) cap.textContent = text;
        el("play")?.classList.toggle("done", !on);
      },
      mic(on) {
        const m = el("mic");
        m.classList.add("pressed");
        setTimeout(() => m.classList.remove("pressed"), 160);
        m.classList.toggle("rec", on);
        m.innerHTML = on ? STOP : MIC;
      },
      rec(on, html) {
        const l = stage.querySelector(".hta-rec");
        l?.classList.toggle("on", on);
        const t = l?.querySelector(".hta-rtext");
        if (t) t.innerHTML = html;
      },
      async type(n, text) {
        const e = el(n);
        e.textContent = "";
        for (const ch of text) {
          e.textContent += ch;
          await s.wait(text.length > 40 ? 28 : 55);
        }
      },
    };
    (async () => {
      while (alive) {
        stage.innerHTML = d.html() + POINTER;
        const c = stage.querySelector(".hta-cursor") as SVGElement;
        c.style.transform = `translate(${stage.clientWidth * 0.75}px, ${stage.clientHeight * 0.8}px)`;
        try {
          await s.wait(500);
          await d.run(s);
          s.step(-1);
          await s.wait(700);
        } catch {
          return;
        }
      }
    })();
    return () => {
      alive = false;
      stepRef.current?.(-1);
    };
  }, [itemTypeId]);
  if (!demo(itemTypeId)) return null;
  return (
    <div className="hta-stage" aria-hidden="true">
      <span className="hta-label">{tr("How to answer · example only, not your test")}</span>
      <div ref={ref} className="hta-inner" />
    </div>
  );
}
