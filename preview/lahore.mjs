import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
const root = "http://127.0.0.1:4748/";
const capture = async (p, label) => {
  const width = p.viewportSize().width;
  await p.screenshot({
    path: ".review/" + label + "-" + width + ".jpg",
    quality: 82,
  });
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    label,
  ).toBeLessThanOrEqual(1);
};
async function test(width, height) {
  const p = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: width >= 700 ? 0.64 : 1,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  try {
    await p.goto(root, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(230);
    await capture(p, "intro");
    await p.waitForTimeout(1500);
    await capture(p, "open");
    const names = ["aurelle", "rose-dusk", "nocturne"];
    const travel = async (t) =>
      p.evaluate((t) => {
        const tower = document.querySelector(".passage"),
          frame = tower.querySelector(".cinema");
        window.scrollTo({
          top:
            tower.offsetTop -
            parseFloat(getComputedStyle(frame).top) +
            (tower.offsetHeight - frame.offsetHeight) * t,
          behavior: "instant",
        });
      }, t);
    await p
      .locator(".prologue")
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await p.waitForTimeout(640);
    await capture(p, "prologue");
    for (const [i, t] of [0, 0.5, 1].entries()) {
      await travel(t);
      await p.waitForTimeout(760);
      await expect(p.locator(".moment.active a")).toHaveAttribute(
        "href",
        "/products/" + names[i],
      );
      await capture(p, "moment-" + i);
    }
    await p.locator(".timeline button").first().click();
    await expect(p.locator(".time-of-day")).toHaveText("15:30");
    await p.locator(".timeline button").last().click();
    await expect(p.locator(".time-of-day")).toHaveText("21:30");
    for (const t of [0, 0.9, 0.5, 0.3, 0.8, 0.01, 0.5]) await travel(t);
    await expect(p.locator(".moment.active a")).toHaveAttribute(
      "href",
      "/products/rose-dusk",
    );
    await p.emulateMedia({ reducedMotion: "reduce" });
    await expect(p.locator(".passage.run")).toHaveCount(0);
    await expect(p.locator(".moment a:visible")).toHaveCount(3);
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await expect(p.locator(".passage.run")).toHaveCount(1);
    await travel(1);
    await p.locator('.moment.active a[href$="nocturne"]').click();
    await expect(p).toHaveURL(root + "products/nocturne");
    await p.goBack();
    await expect(p.locator(".moment.active a")).toHaveAttribute(
      "href",
      "/products/nocturne",
    );
    console.log("Lahore", width, "ok", errors);
    expect(errors).toEqual([]);
  } finally {
    await p.close();
  }
}
try {
  const results = await Promise.allSettled(
    [
      [1440, 900],
      [390, 844],
      [320, 580],
      [568, 320],
      [844, 390],
    ].map(([w, h]) => test(w, h)),
  );
  for (const result of results)
    if (result.status === "rejected") {
      console.error(result.reason);
      process.exitCode = 1;
    }
} finally {
  await browser.close();
}
