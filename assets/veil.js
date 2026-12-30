(() => {
  const $ = (selector, context = document) => context.querySelector(selector);
  const all = (selector, context = document) =>
    Array.from(context.querySelectorAll(selector));
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const hero = $(".hero"),
    maison = $(".maison");
  if (hero) {
    let index = 0,
      touch;
    const slides = all(".plate"),
      copy = all(".hero-copy");
    function show(delta, automatic = false) {
      const previous = index;
      index = (index + delta + slides.length) % slides.length;
      copy.forEach((s, i) => {
        s.hidden = i !== index;
        slides[i].classList.toggle("current", i === index);
        slides[i].classList.toggle("enter", i === index);
        slides[i].classList.toggle("exit", i !== index && i === previous);
        slides[i].setAttribute("aria-hidden", String(i !== index));
      });
      $(".ruler").style.setProperty("--step", index * 100 + "%");
      $(".index").textContent = "0" + (index + 1);
      hero.dispatchEvent(
        new CustomEvent("chapter", { detail: { index, automatic } }),
      );
    }
    hero.addEventListener("advance", () => show(1, true));
    $(".prev").onclick = () => show(-1);
    $(".next").onclick = () => show(1);
    const scene = $(".photographs");
    hero.addEventListener(
      "pointermove",
      (event) => {
        if (!motion.matches || event.pointerType !== "mouse") return;
        scene.style.setProperty(
          "--x",
          63 + (event.clientX / innerWidth) * 26 + "%",
        );
        scene.style.setProperty(
          "--y",
          29 + (event.clientY / innerHeight) * 42 + "%",
        );
      },
      { passive: true },
    );
    hero.addEventListener(
      "touchstart",
      (e) => {
        touch = e.touches[0];
      },
      { passive: true },
    );
    hero.addEventListener(
      "touchend",
      (e) => {
        if (!touch) return;
        const x = e.changedTouches[0].clientX - touch.clientX;
        if (
          Math.abs(x) > 64 &&
          Math.abs(e.changedTouches[0].clientY - touch.clientY) < 55
        )
          show(x < 0 ? 1 : -1);
        touch = null;
      },
      { passive: true },
    );
    let pending = false;
    const cap = (t) => Math.max(0, Math.min(1, t));
    function paint() {
      pending = false;
      document.body.classList.toggle("past", scrollY > 32);
      const h = hero.getBoundingClientRect(),
        m = maison.getBoundingClientRect();
      const animate = motion.matches;
      if (h.bottom >= 0)
        hero.style.setProperty(
          "--drift",
          animate ? Math.min(scrollY * 0.2, 180) + "px" : "0px",
        );
      if (m.bottom >= 0 && m.top < innerHeight)
        maison.style.setProperty(
          "--pan",
          animate
            ? (cap((innerHeight - m.top) / (innerHeight + m.height)) - 0.5) *
                17 +
                "%"
            : "0%",
        );
    }
    function update() {
      if (!pending) {
        requestAnimationFrame(paint);
        pending = true;
      }
    }
    for (const ev of ["scroll", "resize", "pageshow"])
      window.addEventListener(ev, update, { passive: true });
    motion.addEventListener("change", update);
    paint();
  }
  if (motion.matches) {
    const watch = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          watch.unobserve(target);
          if (!motion.matches) return;
          target.animate(
            [
              { opacity: 0, transform: "translateY(26px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 760,
              easing: "cubic-bezier(.12,.65,.29,1)",
              fill: "backwards",
            },
          );
        });
      },
      { threshold: 0.06 },
    );
    all(".tile,.story,.prologue p").forEach((el) => watch.observe(el));
  }
  all("[data-open]").forEach(
    (button) =>
      (button.onclick = () => {
        const id = button.dataset.open;
        $("dialog[open]")?.close();
        if (id === "finder") {
          answers = [];
          ask(false);
        }
        document.getElementById(id).showModal();
      }),
  );
  all("dialog").forEach((d) => {
    d.addEventListener("click", (e) => {
      if (
        e.target.closest("[data-close]") ||
        (e.target === d &&
          (e.clientX < d.getBoundingClientRect().left ||
            e.clientX > d.getBoundingClientRect().right)) ||
        e.target.closest("a")
      )
        d.close();
    });
  });
  const questions = [
    [
      "Where would you spend an afternoon?",
      "A terrace in the sun",
      "A walled rose garden",
      "A room lined with cedar",
      "An orchard after rain",
      "A tailor’s studio",
      "A spice merchant’s table",
    ],
    [
      "What would you bring home?",
      "Fresh bergamot",
      "A silk scarf",
      "A tin of spiced tea",
      "A branch of green figs",
      "A bunch of violets",
      "Dark cherries in syrup",
    ],
    [
      "What should linger?",
      "Gentle warmth",
      "A soft floral trail",
      "Dark, smoky woods",
      "Cool, green earth",
      "Clean, powdery musk",
      "Rich fruit and warm spice",
    ],
  ];
  let answers = [];
  const box = $("#questions"),
    back = $("#back"),
    matches = all(".match");
  function ask(focus) {
    const i = answers.length;
    matches.forEach((m) => (m.hidden = true));
    box.hidden = i === questions.length;
    back.hidden = i === 0;
    $("#step-count").textContent = box.hidden
      ? "Your match"
      : i + 1 + " of " + questions.length;
    back.textContent = box.hidden ? "Start over" : "Previous";
    if (box.hidden) {
      const best =
        answers.find(
          (choice) => answers.filter((a) => a === choice).length > 1,
        ) ?? answers.at(-1);
      const match = matches[best] || matches[0];
      if (match) {
        match.hidden = false;
        $("a", match).focus({ preventScroll: true });
      }
    } else {
      const [question, ...options] = questions[i];
      const label = document.createElement("h2");
      label.tabIndex = -1;
      label.textContent = question;
      box.replaceChildren(label);
      options.forEach((text, n) => {
        const option = document.createElement("button");
        option.textContent = text;
        option.onclick = () => {
          answers.push(n);
          ask(true);
        };
        box.append(option);
      });
      if (focus) label.focus({ preventScroll: true });
    }
    $("#finder").scrollTop = 0;
  }
  back.onclick = () => {
    if (box.hidden) answers = [];
    else answers.pop();
    ask(true);
  };
  all("input[data-price]").forEach(
    (el) =>
      (el.onchange = () => {
        $("#price").textContent = el.dataset.price;
        $(".detail [type=submit]").disabled = el.disabled;
        const url = new URL(location.href);
        url.searchParams.set("variant", el.value);
        history.replaceState(history.state, "", url);
        all(".edition [name=return_to]").forEach(
          (f) => (f.value = url.pathname + url.search),
        );
      }),
  );
  all("[data-nudge]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const field = $("input", btn.closest(".line-description"));
        field.value =
          btn.dataset.nudge === "0"
            ? 0
            : Math.min(
                9,
                Math.max(0, Number(field.value) + Number(btn.dataset.nudge)),
              );
        field.form.requestSubmit();
      }),
  );
  const city = $("#city");
  if (city) city.onchange = () => city.form.requestSubmit();
  const checkout = $("#delivery");
  if (checkout)
    checkout.addEventListener("submit", () => {
      if ($("#buy")) $("#buy").textContent = "Updating…";
    });
  window.addEventListener("pageshow", (e) => {
    if (
      e.persisted &&
      $(".wrap .split, .page-cart,.page-orders, .page-checkout")
    )
      location.reload();
  });
})();
