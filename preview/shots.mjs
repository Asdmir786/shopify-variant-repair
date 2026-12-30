import { chromium } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const [width, height] of [
    [1440, 880],
    [390, 844],
    [320, 580],
    [820, 950],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      deviceScaleFactor: width > 600 ? 0.72 : 1,
    });
    p.on("pageerror", (e) => console.log("Error", e));
    await p.goto("http://127.0.0.1:4748/");
    await p.waitForTimeout(1500);
    console.log(
      width,
      await p.evaluate(() => ({
        offset: document.documentElement.scrollWidth - innerWidth,
        loaded: document.images[0].naturalWidth,
      })),
    );
    await p.screenshot({ path: ".review/hero-" + width + ".jpg", quality: 83 });
    if (width > 1300 || width === 390) {
      await p.locator(".collection").scrollIntoViewIfNeeded();
      await p.waitForTimeout(1200);
      await p.screenshot({
        path: ".review/items-" + width + ".jpg",
        quality: 80,
      });
      await p.goto("http://127.0.0.1:4748/products/aurelle");
      await p.waitForTimeout(800);
      await p.screenshot({
        path: ".review/product-" + width + ".jpg",
        quality: 82,
      });
    }
    await p.close();
  }
} finally {
  await b.close();
}
