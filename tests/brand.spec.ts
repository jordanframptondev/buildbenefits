import { expect, test } from "@playwright/test";

test("the brand guide is hidden from search engines, the home page is not", async ({ page }) => {
  await page.goto("/brand");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.goto("/");
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
});

test("every brand color is listed", async ({ page }) => {
  await page.goto("/brand");
  for (const hex of ["#0F1F4B", "#B5D8DF", "#2D3748", "#64748B", "#F0F8F9", "#FFFFFF"]) {
    await expect(page.getByText(hex, { exact: true })).toBeVisible();
  }
});

test("the listed colors match the ones the site uses", async ({ page }) => {
  await page.goto("/brand");
  const tokens = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return ["ink", "ice", "charcoal", "slate", "pale", "white"].map((name) =>
      style.getPropertyValue(`--${name}`).trim().toUpperCase().replace(/^#(.)(.)(.)$/, "#$1$1$2$2$3$3"),
    );
  });
  const listed = await page.locator("#colors [data-hex]").evaluateAll((all) => all.map((e) => e.textContent));
  expect(listed).toEqual(tokens);
});

test("every logo download works", async ({ page, request }) => {
  await page.goto("/brand");
  const links = await page.locator("a[download]").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
  expect(links).toHaveLength(24);
  for (const link of links) {
    const response = await request.get(link);
    expect(response.status(), link).toBe(200);
    expect(response.headers()["content-type"]).toContain(link.endsWith("svg") ? "image/svg+xml" : "image/png");
  }
});

test("logos stay inside their tiles", async ({ page }) => {
  await page.goto("/brand");
  for (const logo of await page.locator("#logo li img").all()) {
    await logo.scrollIntoViewIfNeeded();
    const inside = await logo.evaluate((img) => {
      const [a, b] = [img.getBoundingClientRect(), img.parentElement!.getBoundingClientRect()];
      return a.height > 0 && a.top >= b.top && a.bottom <= b.bottom && a.left >= b.left && a.right <= b.right;
    });
    expect(inside).toBe(true);
  }
});

for (const width of [320, 768, 1440]) {
  test(`brand guide has no sideways scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/brand");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("brand guide sections run the full width with square corners", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto("/brand");
  const sections = await page.locator("main > section").all();
  expect(sections).toHaveLength(5);
  for (const section of sections) {
    await expect(section).toHaveCSS("border-radius", "0px");
    expect(await section.evaluate((s) => s.getBoundingClientRect().width)).toBe(1440);
  }
});
