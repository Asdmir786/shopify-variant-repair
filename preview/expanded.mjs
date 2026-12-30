import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
const baseURL = "http://127.0.0.1:4748";
try {
  await Promise.all(
    [1440, 1024, 390, 320].map(async (width) => {
      const page = await browser.newPage({
        viewport: { width, height: width === 320 ? 640 : 840 },
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      page.setDefaultTimeout(22000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      const check = async () =>
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
      const frame = async (label) =>
        page.screenshot({
          path: ".review/" + label + "-" + width + ".jpg",
          quality: 78,
        });
      await page.goto(baseURL, { waitUntil: "domcontentloaded" });
      await check();
      await expect(page.locator(".tile")).toHaveCount(6);
      await page.waitForTimeout(1700);
      await frame("film");
      const pause = page.locator(".film-toggle");
      if (width === 320) await expect(pause).toBeHidden();
      else {
        await pause.click();
        await expect(pause).toHaveAccessibleName("Play fragrance film");
        await page.locator(".next").click();
        await expect(page.locator(".hero-copy:visible time")).toHaveText(
          "18:30",
        );
      }
      await page.locator(".menu").click();
      const links = page.locator(".menu-index a");
      await expect(links).toHaveCount(6);
      await links.nth(4).focus();
      await expect(page.locator(".menu-scent").nth(4)).toHaveClass(
        /highlighted/,
      );
      await page.locator(".menu-scent").nth(4).evaluate((image) => image.decode());
      await page.waitForTimeout(950);
      await frame("menu");
      await page.keyboard.press("Escape");
      await expect(page.locator("#navigation")).toBeHidden();
      await check();
      const hrefs = await links.evaluateAll((a) => a.map((t) => t.href));
      const scents = [
        "Aurelle",
        "Rose Dusk",
        "Nocturne",
        "Serein",
        "Iris Silk",
        "Santal Rouge",
      ];
      if (width === 390 || width === 1440) {
        for (let n = 3; n < 6; n++) {
          await page.locator(".menu").click();
          await page.locator("#navigation [data-open=finder]").click();
          for (let i = 0; i < 3; i++)
            await page.locator("#questions button").nth(n).click();
          await expect(page.locator(".match:visible")).toContainText(scents[n]);
          await page.locator(".match:visible a").click();
          await expect(page).toHaveURL(hrefs[n]);
          await expect(page.locator("h1")).toContainText(scents[n]);
          await expect(page.locator("input[data-price]")).toHaveCount(3);
          await page.locator(".perfume-views button").last().click();
          await expect(page.locator(".exposure").last()).toHaveClass(
            /selected/,
          );
          await check();
        }
      }
      expect(errors).toEqual([]);
      console.log("Expanded OK", width);
      await page.close();
    }),
  );
} finally {
  await browser.close();
}
