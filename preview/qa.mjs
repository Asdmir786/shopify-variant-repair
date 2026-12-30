import { chromium, expect } from "@playwright/test";
const b = await chromium.launch({ channel: "chrome" });
const url = "http://127.0.0.1:4748";
try {
  for (const width of [1366, 390, 320]) {
    const p = await b.newPage({
      viewport: {
        width,
        height: width === 320 ? 580 : width === 390 ? 844 : 768,
      },
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(13000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const role = (name) => p.getByRole("button", { name, exact: true });
    const check = async () => {
      const overflow = await p.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      expect(overflow, p.url()).toBeLessThanOrEqual(1);
    };
    const edition = async (name) => {
      if (width < 740) await role("Open navigation").click();
      await role(name).click();
      await expect(
        p.locator('.top [value="' + name.toLowerCase() + '"]'),
      ).toHaveAttribute("aria-pressed", "true");
    };
    await p.goto(url);
    await check();
    await role("Next fragrance").click();
    await expect(p.locator(".hero h2").first()).toHaveText("Rose Dusk");
    await role("Previous fragrance").click();
    await p.locator(".collection [data-open=finder]").click();
    for (let i = 0; i < 3; i++)
      await p.locator("#questions button").first().click();
    await expect(p.locator(".match:visible h2")).toHaveText("Aurelle");
    await p.locator(".match:visible .act").click();
    await check();
    await role("Ingredients").click();
    await expect(p.locator(".photo-caption")).toContainText("Bergamot");
    await p.keyboard.press("ArrowRight");
    await expect(role("Lahore")).toHaveAttribute("aria-pressed", "true");
    await expect(p.locator(".photo-caption")).toContainText("courtyard");
    await p.locator("input[data-price]").last().check();
    await expect(role("Bottle")).toHaveAttribute("aria-pressed", "true");
    await expect(p.locator("#price")).toHaveText("Rs. 20,800");
    await edition("Before");
    await expect(p.locator("input[data-price]").last()).toBeChecked();
    await p.locator(".detail .act").click();
    await expect(p.locator(".alert")).toContainText(
      "Selected 100 ml, received 30 ml",
    );
    await check();
    await role("Checkout").click();
    await expect(p.locator(".alert").first()).toContainText(
      "Delivery unavailable",
    );
    await check();
    await role("Switch to After").click();
    await expect(p.locator("aside")).toContainText("100 ml");
    await expect(p.locator("aside")).toContainText("20,800");
    await p.locator("#city").selectOption("Multan");
    await expect(p.locator(".split")).toContainText("Garden Road, Multan");
    await role("Save order").click();
    await expect(p.locator("h1")).toHaveText("Order saved");
    await expect(p.locator("aside")).toContainText("100 ml");
    await check();
    await p.locator(".wrap .act").click();
    await expect(p.locator(".pair")).toContainText("Multan");
    expect(errors).toEqual([]);
    console.log("OK", width);
    await p.close();
  }
} finally {
  await b.close();
}

