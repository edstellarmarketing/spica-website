/*
 * Header menus: dropdowns (click / hover / keyboard) and the mobile menu.
 * Kept separate from main.js so the menus still work if WebGL fails.
 */
(() => {
  const items = [...document.querySelectorAll(".nav-list > li")].filter((li) => li.querySelector(".menu"));
  const hover = matchMedia("(hover: hover)");

  function setOpen(li, open) {
    li.classList.toggle("open", open);
    li.querySelector(".nav-trigger").setAttribute("aria-expanded", String(open));
  }
  function closeAll(except) {
    items.forEach((li) => { if (li !== except) setOpen(li, false); });
  }

  items.forEach((li) => {
    const btn = li.querySelector(".nav-trigger");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !li.classList.contains("open");
      closeAll(li);
      setOpen(li, open);
    });
    li.addEventListener("mouseenter", () => { if (hover.matches) { closeAll(li); setOpen(li, true); } });
    li.addEventListener("mouseleave", () => { if (hover.matches) setOpen(li, false); });
    li.addEventListener("focusout", (e) => { if (!li.contains(e.relatedTarget)) setOpen(li, false); });
  });

  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-list")) closeAll(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = items.find((li) => li.classList.contains("open"));
    if (open) { setOpen(open, false); open.querySelector(".nav-trigger").focus(); }
    if (mm.classList.contains("open")) { toggleMobile(false); burger.focus(); }
  });

  /* mobile menu */
  const burger = document.getElementById("burger");
  const mm = document.getElementById("mobile-menu");
  function toggleMobile(open) {
    mm.classList.toggle("open", open);
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  burger.addEventListener("click", () => toggleMobile(!mm.classList.contains("open")));
  mm.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleMobile(false)));
})();
