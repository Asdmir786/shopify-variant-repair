(() => {
  const opening = document.querySelector(".shutters");
  if (opening) {
    const unveil = () => document.documentElement.classList.remove("overture");
    opening.addEventListener("animationend", (event) => {
      if (event.animationName === "clear-screen") unveil();
    });
    addEventListener("scroll", unveil, { once: true, passive: true });
    addEventListener("pointerdown", unveil, { once: true, passive: true });
    addEventListener("pagehide", unveil, { once: true });
  }

  const story = document.querySelector(".passage");
  if (!story) return;
  const screen = story.querySelector(".cinema");
  const moments = Array.from(story.querySelectorAll(".moment"));
  const controls = Array.from(story.querySelectorAll(".timeline button"));
  if (moments.length !== 3) return;
  const faces = moments.map((el) => el.querySelector(".exposure"));
  const meter = story.querySelector(".light-meter");
  const readout = meter.querySelector(".time-of-day");
  const intro = document.querySelector(".prologue");
  const motion = matchMedia(
    "(prefers-reduced-motion: no-preference) and (min-height: 570px)",
  );
  const max = (t) => Math.max(0, Math.min(1, t));
  const softness = (t) => t * t * (3 - 2 * t);
  let active = -1,
    queued = false,
    pinned = false;
  let lastTime = -1;
  const updateChapter = (next) => {
    if (active === next) return;
    const previous = active;
    const moveFocus = moments[active]?.contains(document.activeElement);
    active = next;
    moments.forEach((el, i) => {
      el.classList.toggle("active", i === next);
      el.inert = i !== next;
      controls[i].setAttribute("aria-pressed", String(i === next));
    });
    if (moveFocus)
      moments[next].querySelector("a").focus({ preventScroll: true });
    const direction = next > previous ? 1 : -1;
    moments[next].querySelectorAll("h3,p,a").forEach((el, i) => {
      el.getAnimations().forEach((animation) => animation.cancel());
      el.animate(
        [
          { opacity: 0.15, transform: "translateY(" + direction * 16 + "px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 520,
          delay: i * 48,
          easing: "cubic-bezier(.17,.73,.2,1)",
          fill: "backwards",
        },
      );
    });
  };
  function render() {
    queued = false;
    if (!pinned) return;
    const rect = story.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(screen).top);
    const height = screen.offsetHeight;
    const travel = rect.height - height;
    if (travel <= 0) return;
    // Scroll position always owns the clock, exposure and chapter, even on a fast reverse.
    const progress = max((top - rect.top) / travel);
    const rise = max(1 - (rect.top - top) / height);
    const open = softness(max(rise / 0.84));
    intro.style.setProperty("--turn", open * 90 + "deg");
    screen.style.setProperty("--frame", (1 - open) * 25 + "%");
    screen.style.setProperty("--arch", (1 - open) * 32 + "%");
    screen.style.setProperty("--arrival", softness(max((rise - 0.65) / 0.2)));
    const time = Math.round(930 + 360 * progress);
    if (time !== lastTime) {
      lastTime = time;
      readout.textContent =
        Math.floor(time / 60) + ":" + String(time % 60).padStart(2, "0");
      meter.style.setProperty("--minute", time * 6 + "deg");
      meter.style.setProperty("--hour", time * 0.5 + "deg");
    }
    screen.style.setProperty("--travel", progress);
    faces.forEach((el, i) => {
      const local = progress * 2 - i;
      const opacity = i === 0 ? 1 : softness(max((local + 0.74) / 0.48));
      el.style.setProperty("--light", opacity);
      el.style.setProperty(
        "--scale",
        (1.13 - 0.13 * max((local + 0.8) / 1.6)).toFixed(4),
      );
    });
    updateChapter(Math.round(progress * 2));
  }
  function schedule() {
    if (!queued && pinned) {
      queued = true;
      requestAnimationFrame(render);
    }
  }
  controls.forEach((button, i) => {
    button.onclick = () => {
      const top = parseFloat(getComputedStyle(screen).top);
      const rect = story.getBoundingClientRect();
      const dest =
        scrollY +
        rect.top -
        top +
        ((rect.height - screen.offsetHeight) * i) / 2;
      scrollTo({ top: dest, behavior: "smooth" });
    };
  });
  function sync() {
    const on = motion.matches;
    if (on === pinned) return;
    const current = Math.max(0, active);
    const inside =
      screen.getBoundingClientRect().top <= 96 &&
      screen.getBoundingClientRect().bottom > innerHeight / 2;
    pinned = on;
    story.classList.toggle("run", on);
    if (on) render();
    else {
      moments.forEach((el) => {
        el.inert = false;
        el.classList.remove("active");
      });
      intro.style.removeProperty("--turn");
      active = -1;
      if (inside)
        moments[current].scrollIntoView({
          behavior: "instant",
          block: "start",
        });
    }
  }
  // Decode nearby scenes before their reveal instead of pausing the scroll.
  const preload = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      preload.disconnect();
      faces.forEach((el) => {
        el.querySelector("img").loading = "eager";
      });
    },
    { rootMargin: "120% 0px" },
  );
  preload.observe(story);
  motion.addEventListener("change", sync);
  for (const event of ["resize", "pageshow", "scroll"])
    window.addEventListener(event, schedule, { passive: true });
  sync();
})();
