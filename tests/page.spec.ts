import { expect, test, type Page } from "@playwright/test";

const EMAIL = "tamiheber@gmail.com";
const emailButton = (page: Page) => page.getByRole("link", { name: "Email Build Benefits" });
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
  await expect(emailButton(page)).toBeInViewport();
});

test("the address is not printed on the page, and the button is an email link without scripts", async ({ page }) => {
  await page.goto("/");
  await expect(emailButton(page)).toHaveAttribute("href", `mailto:${EMAIL}?subject=Build%20Benefits%20inquiry`);
  await expect(page.locator("body")).not.toContainText(EMAIL);
});

const dialog = (page: Page) => page.getByRole("dialog", { name: "Send us an email" });
const copyButton = (page: Page) => dialog(page).getByRole("button", { name: "Copy email address" });

test("the email button opens a box where the address can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await emailButton(page).click();
  await expect(dialog(page)).toContainText(EMAIL);
  await expect(dialog(page).getByRole("link", { name: "Open email app" })).toHaveAttribute("href", /^mailto:/);
  await copyButton(page).click();
  await expect(dialog(page).getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  await expect(dialog(page).getByRole("status")).toBeEmpty();
});

test("the email box closes with the X, Escape or a click outside, and can be opened again", async ({ page }) => {
  await page.goto("/");
  const closers = [
    () => dialog(page).getByRole("button", { name: "Close" }).click(),
    () => page.keyboard.press("Escape"),
    () => page.mouse.click(5, 300),
  ];
  for (const close of closers) {
    await emailButton(page).click();
    await expect(dialog(page)).toBeVisible();
    await close();
    await expect(dialog(page)).toBeHidden();
    await expect(emailButton(page)).toBeFocused();
  }
});

test("dragging to select the address does not close the email box", async ({ page }) => {
  await page.goto("/");
  await emailButton(page).click();
  await dialog(page).getByText(EMAIL).hover();
  await page.mouse.down();
  await page.mouse.move(5, 300);
  await page.mouse.up();
  await expect(dialog(page)).toBeVisible();
});

test("a blocked clipboard is explained", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("blocked")) },
    });
  });
  await page.goto("/");
  await emailButton(page).click();
  await copyButton(page).click();
  await expect(dialog(page).getByRole("status")).toContainText("Copying is blocked in this browser");
});

test("the email box fits narrow phones", async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/");
    await emailButton(page).click();
    const box = (await dialog(page).boundingBox())!;
    const address = (await dialog(page).getByText(EMAIL).boundingBox())!;
    const icon = (await copyButton(page).boundingBox())!;
    expect(address.x + address.width, `${width}px`).toBeLessThanOrEqual(icon.x);
    expect(icon.x + icon.width, `${width}px`).toBeLessThanOrEqual(box.x + box.width - 20);
  }
});

test("the header's Contact button stays inside the margin on phones", async ({ page }) => {
  for (const width of [320, 360, 375]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/");
    await jumpTo(page, 1000);
    await expect(header(page)).toHaveAttribute("data-state", "cta");
    // The logo is still shrinking when the button arrives, so wait for the header to settle.
    const rightEdge = () => headerContact(page).evaluate((a) => a.getBoundingClientRect().right);
    await expect.poll(rightEdge, { message: `${width}px` }).toBeLessThanOrEqual(width - 23);
  }
});

test("buttons stay navy and lift under the pointer", async ({ page }) => {
  await page.goto("/");
  await jumpTo(page, 1000);
  await expect(header(page)).toHaveAttribute("data-state", "cta");
  await expect(header(page)).toHaveCSS("height", "72px"); // It moves until the header has shrunk.
  await headerContact(page).hover();
  await expect(headerContact(page)).toHaveCSS("translate", "0px -3px");
  await emailButton(page).hover();
  await expect(emailButton(page)).toHaveCSS("translate", "0px -3px");
  await expect(emailButton(page)).toHaveCSS("background-color", "rgb(15, 31, 75)");
});

test("text sits above the decorative lines", async ({ page }) => {
  await page.goto("/");
  for (const wrap of await page.locator("main section > .wrap").all()) {
    await expect(wrap).toHaveCSS("position", "relative");
  }
});

test("the headline is not cut off", async ({ page }) => {
  for (const width of [320, 375, 820, 821, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const fits = await page.getByRole("heading", { level: 1 }).evaluate((h1) =>
      [...h1.children].every((line) => line.scrollWidth <= line.clientWidth),
    );
    expect(fits, `${width}px`).toBe(true);
  }
});

test("on phones the banner shows the logo once, with the tagline on two lines", async ({ page }) => {
  for (const width of [320, 375, 430, 768]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main.locator("section").first().locator("svg:not([data-icon])")).toBeHidden();
    const tagline = main.getByText("Self administered health plans");
    await expect(tagline).toBeVisible();
    const lines = await tagline.evaluate((p) => p.clientHeight / parseFloat(getComputedStyle(p).lineHeight));
    expect(Math.round(lines), `${width}px`).toBe(2);
  }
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
    const button = (await emailButton(page).boundingBox())!;
    const column = (await page.locator("#contact .wrap").boundingBox())!;
    expect(button.x + button.width).toBeLessThanOrEqual(column.x + column.width);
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
  test("all copy and the email button are visible", async ({ page }) => {
    await page.goto("/");
    for (const heading of await page.getByRole("heading").all()) {
      await expect(heading).toHaveCSS("opacity", "1");
    }
    for (const item of await page.locator("[data-reveal]").all()) {
      await expect(item).toHaveCSS("opacity", "1");
    }
    await expect(emailButton(page)).toBeVisible();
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
