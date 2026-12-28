import { expect, test, type Page } from "@playwright/test";

const EMAIL = "tamiheber@gmail.com";
const header = (page: Page) => page.getByRole("banner");
const headerContact = (page: Page) => header(page).getByRole("link", { name: "Contact" });
const jumpTo = (page: Page, y: number) =>
  page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);

test("header picks up the Contact button after the hero and drops it at the contact section", async ({ page }) => {
  await page.goto("/");
  await expect(header(page)).toHaveAttribute("data-state", "top");
  await expect(headerContact(page)).toBeHidden();

  await jumpTo(page, 1000);
  await expect(header(page)).toHaveAttribute("data-state", "cta");
  await expect(headerContact(page)).toBeVisible();

  await jumpTo(page, 100_000);
  await expect(header(page)).toHaveAttribute("data-state", "end");
  await expect(headerContact(page)).toBeHidden();
});

for (const width of [375, 1280]) {
  test(`header changes only once while scrolling slowly past the hero button at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.locator('[data-reveal="waiting"]').first()).toBeAttached();
    const changes = await page.evaluate(async () => {
      const bar = document.querySelector("header")!;
      const entrance = document.getAnimations().filter((a) => a.playState === "running");
      await Promise.all(entrance.map((a) => a.finished));
      const end = document.getElementById("hero-cta")!.getBoundingClientRect().bottom;
      const seen = [bar.dataset.state];
      const watcher = new MutationObserver(() => seen.push(bar.dataset.state));
      watcher.observe(bar, { attributeFilter: ["data-state"] });
      for (let y = end - 130; y < end - 50; y += 2) {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((done) => setTimeout(done, 60));
      }
      return seen;
    });
    expect(changes).toEqual(["top", "cta"]);
  });
}

test("the hero Contact button scrolls to the contact section", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: "Tell us about your plan" });
  await expect(heading).toHaveCSS("opacity", "0");
  await page.locator("#hero-cta").click();
  await expect(heading).toBeInViewport();
  await expect(heading).toHaveCSS("opacity", "1");
  await expect(page.getByRole("link", { name: EMAIL })).toBeInViewport();
});

test("the email link opens a new message with a subject", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: EMAIL })).toHaveAttribute(
    "href",
    `mailto:${EMAIL}?subject=Build%20Benefits%20inquiry`,
  );
});

test("the copy icon copies the address and says so", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.getByRole("status")).toHaveText("Email address copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  await expect(page.getByRole("status")).toBeEmpty();
});

test("a blocked clipboard is explained", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("blocked")) },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Copy email address" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Copying is blocked in this browser. Select the address to copy it.",
  );
  await page.waitForTimeout(3500);
  await expect(page.getByRole("status")).not.toBeEmpty();
});

test("landing directly on #contact shows the section clear of the header", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/#contact");
  const heading = page.getByRole("heading", { name: "Tell us about your plan" });
  await expect(header(page)).toHaveAttribute("data-state", "end");
  await expect(heading).toBeInViewport();
  const bar = (await header(page).boundingBox())!;
  expect((await heading.boundingBox())!.y).toBeGreaterThan(bar.y + bar.height);
});

test("the lines spread as the statement panel scrolls past", async ({ page }) => {
  await page.goto("/");
  const line = page.locator("[data-contour]").first().locator("path").last();
  const before = await line.getAttribute("d");
  await jumpTo(page, 900);
  await expect.poll(() => line.getAttribute("d")).not.toBe(before);
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`no sideways scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const email = (await page.getByRole("link", { name: EMAIL }).boundingBox())!;
    const copy = (await page.getByRole("button", { name: "Copy email address" }).boundingBox())!;
    expect(copy.x).toBeGreaterThanOrEqual(email.x + email.width);
    const column = (await page.locator("#contact .wrap").boundingBox())!;
    expect(copy.x + copy.width).toBeLessThanOrEqual(column.x + column.width);
    // Side by side, not wrapped.
    expect(Math.abs(copy.y + copy.height / 2 - (email.y + email.height / 2))).toBeLessThan(12);
  });
}

test("printing includes text that has not been scrolled to", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ media: "print" });
  for (const item of await page.locator("[data-reveal]").all()) await expect(item).toHaveCSS("opacity", "1");
});

test("text still appears if the scripts fail to load", async ({ page }) => {
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/");
  for (const item of await page.locator("[data-reveal]").all()) {
    await expect(item).toHaveCSS("opacity", "1", { timeout: 8000 });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("all copy and the email link are visible", async ({ page }) => {
    await page.goto("/");
    for (const heading of await page.getByRole("heading").all()) {
      await expect(heading).toHaveCSS("opacity", "1");
    }
    for (const item of await page.locator("[data-reveal]").all()) {
      await expect(item).toHaveCSS("opacity", "1");
    }
    await expect(page.getByRole("link", { name: EMAIL })).toBeVisible();
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("nothing is hidden and the lines stay still", async ({ page }) => {
    await page.goto("/");
    const items = await page.locator("[data-reveal]").all();
    expect(items.length).toBeGreaterThan(8);
    for (const item of items) await expect(item).toHaveCSS("opacity", "1");
    const line = page.locator("[data-contour]").first().locator("path").last();
    const before = await line.getAttribute("d");
    await jumpTo(page, 900);
    await page.waitForTimeout(400);
    expect(await line.getAttribute("d")).toBe(before);
  });
});
