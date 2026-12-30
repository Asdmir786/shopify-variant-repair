(() => {
  const nav = document.querySelector("#navigation");
  const toggle = document.querySelector(".menu");
  const images = [...nav.querySelectorAll(".menu-scent")];
  const warmIndex = () => images.forEach((image) => { image.loading = "eager"; });
  for (const event of ["pointerenter", "focus", "pointerdown"]) {
    toggle.addEventListener(event, warmIndex, { once: true });
  }
  const rows = nav.querySelectorAll(".menu-index a");
  rows.forEach((link, i) => {
    const preview = () =>
      images.forEach((img, n) => img.classList.toggle("highlighted", i === n));
    link.addEventListener("pointerenter", preview);
    link.addEventListener("focus", preview);
    if (new URL(link.href).pathname === location.pathname) {
      link.setAttribute("aria-current", "page");
      preview();
    }
  });
  toggle.setAttribute("aria-expanded", "false");
  new MutationObserver(() =>
    toggle.setAttribute("aria-expanded", String(nav.open)),
  ).observe(nav, { attributeFilter: ["open"] });

  // One clock for the location shot, bottle dissolve and playhead.
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const stills = [...hero.querySelectorAll(".still")];
  const button = hero.querySelector(".film-toggle");
  const reel = hero.querySelector(".reel");
  const copy = hero.querySelector(".hero-inner");
  const progress = document.createElement("i");
  button.parentNode.querySelector(".ruler").append(progress);
  let index = 0;
  let visible = false;
  let paused = false;
  let tracks = [];
  function playback() {
    const blocked =
      paused ||
      !visible ||
      document.hidden ||
      document.querySelector("dialog[open]") ||
      copy.matches(":focus-within") ||
      copy.querySelector("a:hover");
    for (const track of tracks) blocked ? track.pause() : track.play();
    copy.setAttribute(
      "aria-live",
      paused || !motion.matches ? "polite" : "off",
    );
  }
  function chapter() {
    tracks.forEach((t) => t.cancel());
    tracks = [];
    button.hidden = !motion.matches;
    progress.hidden = !motion.matches;
    if (!motion.matches) return;
    const frame = stills[index];
    stills.forEach((s) => s.classList.toggle("live", s === frame));
    const timing = { duration: 10400, fill: "both" };
    const clock = progress.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      timing,
    );
    tracks = [
      clock,
      reel.animate(
        [
          { opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.09 },
          { opacity: 1, offset: 0.36, easing: "ease-in-out" },
          { opacity: 0, offset: 0.52 },
          { opacity: 0, offset: 1 },
        ],
        timing,
      ),
      frame.animate(
        [{ transform: "scale(1.02)" }, { transform: "scale(1.18)" }],
        timing,
      ),
    ];
    clock.onfinish = () => {
      if (tracks[0] === clock) hero.dispatchEvent(new Event("advance"));
    };
    playback();
  }
  hero.addEventListener("chapter", (e) => {
    index = e.detail.index;
    chapter();
    // A manually selected fragrance can still be inspected in pause mode.
    if (paused) tracks.forEach((t) => (t.currentTime = 5750));
  });
  button.addEventListener("click", () => {
    paused = !paused;
    button.classList.toggle("paused", paused);
    button.setAttribute(
      "aria-label",
      (paused ? "Play" : "Pause") + " fragrance film",
    );
    playback();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(hero);
  document
    .querySelectorAll("dialog")
    .forEach((el) =>
      new MutationObserver(playback).observe(el, { attributeFilter: ["open"] }),
    );
  document.addEventListener("visibilitychange", playback);
  for (const el of copy.querySelectorAll("a")) {
    for (const ev of ["pointerenter", "pointerleave", "focusin", "focusout"])
      el.addEventListener(ev, () => requestAnimationFrame(playback));
  }
  motion.addEventListener("change", chapter);
  chapter();
})();
