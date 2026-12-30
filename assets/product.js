(() => {
  const gallery = document.querySelector("[data-gallery]");
  const views = gallery?.querySelector(".perfume-views");
  if (!views) return;
  const frames = [...gallery.querySelectorAll(".exposure")];
  const choices = [...views.querySelectorAll("button")];
  const caption = views.querySelector(".photo-caption");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  let active = 0;
  let touch;
  function choose(index) {
    active = (index + frames.length) % frames.length;
    frames.forEach((frame, i) => {
      frame.classList.toggle("selected", i === active);
      frame.setAttribute("aria-hidden", String(i !== active));
      choices[i].setAttribute("aria-pressed", String(i === active));
    });
    caption.textContent = active ? frames[active].alt : "";
    if (motion.matches)
      caption.animate(
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 520 },
      );
  }
  choices.forEach((btn, i) => btn.addEventListener("click", () => choose(i)));
  views.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    choose(active + (e.key === "ArrowLeft" ? -1 : 1));
    choices[active].focus({ preventScroll: true });
  });
  gallery.addEventListener(
    "touchstart",
    (e) => {
      touch = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  gallery.addEventListener("touchcancel", () => {
    touch = null;
  });
  gallery.addEventListener(
    "touchend",
    (e) => {
      if (!touch) return;
      const end = e.changedTouches[0];
      const dx = end.clientX - touch.clientX;
      if (
        Math.abs(dx) >
        Math.max(44, Math.abs(end.clientY - touch.clientY) * 1.35)
      )
        choose(active + (dx < 0 ? 1 : -1));
      touch = null;
    },
    { passive: true },
  );
  views.hidden = false;
  document.querySelector(".detail form")?.addEventListener("change", () => {
    if (active) choose(0);
    if (motion.matches)
      document.getElementById("price")?.animate(
        [
          { opacity: 0, transform: "translateY(-5px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 320 },
      );
  });
})();
