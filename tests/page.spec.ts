import { expect, test, type Locator, type Page } from "@playwright/test";

const EMAIL = "tamiheber@gmail.com";
const startButton = (page: Page) => page.locator("#contact").getByRole("link", { name: "Start a conversation" });
const header = (page: Page) => page.getByRole("banner");
const headerContact = (page: Page) => header(page).getByRole("link", { name: "Contact" });
const PAST_HERO = 1500; // The hero is longest on phones.
const jumpTo = (page: Page, y: number) =>
  page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);

test("header picks up the Contact button after the hero and keeps it to the end of the page", async ({ page }) => {
  await page.goto("/");
  await expect(header(page)).toHaveAttribute("data-state", "top");
  await expect(headerContact(page)).toBeHidden();

  await jumpTo(page, PAST_HERO);
  await expect(header(page)).toHaveAttribute("data-state", "cta");
  await expect(headerContact(page)).toBeVisible();

  await jumpTo(page, 100_000);
  await expect(header(page)).toHaveAttribute("data-state", "cta");
  await expect(headerContact(page)).toBeVisible();
});

for (const width of [375, 1280]) {
  test(`header changes only once while scrolling slowly past the hero button at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.locator('[data-reveal="waiting"]').first()).toBeAttached();
    const changes = await page.evaluate(async () => {
      const bar = document.querySelector("header")!;
      // Scroll-linked animations never finish, so wait only for the timed ones.
      const entrance = document.getAnimations().filter((a) => a.playState === "running" && a.timeline === document.timeline);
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

test("every contact button opens the same pop-up, without scrolling or changing the address", async ({ page }) => {
  await page.goto("/");
  const buttons: [Locator, number][] = [
    [page.locator("#hero-cta"), 0],
    [headerContact(page), PAST_HERO],
    [startButton(page), 100_000],
  ];
  for (const [button, y] of buttons) {
    await jumpTo(page, y);
    await expect(button).toBeVisible();
    const before = await page.evaluate(() => scrollY);
    await button.click();
    await expect(dialog(page)).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await expect(dialog(page).getByRole("heading")).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(before);
    expect(await page.evaluate(() => location.pathname + location.hash)).toBe("/");
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
  }
});

test("the logo scrolls to the top without changing the address", async ({ page }) => {
  await page.goto("/#contact");
  await header(page).getByRole("link", { name: "Build Benefits" }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  expect(await page.evaluate(() => location.pathname + location.hash)).toBe("/");
  await expect(page.locator("#top")).toBeFocused();
  await expect(page.locator("#top")).toHaveCSS("outline-style", "none");
});

test("the logo link stays inside the header once the page scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await jumpTo(page, PAST_HERO);
  await expect.poll(async () => (await header(page).boundingBox())!.height).toBe(72);
  const below = await page.evaluate(() => {
    const logo = document.querySelector("header a")!;
    const { left, width } = logo.getBoundingClientRect();
    const bottom = document.querySelector("header")!.getBoundingClientRect().bottom;
    return [1, 8, 16].filter((gap) => logo.contains(document.elementFromPoint(left + width / 2, bottom + gap)));
  });
  expect(below).toEqual([]);
  const short = (await header(page).locator("a svg").first().boundingBox())!;
  expect(Math.abs(short.y + short.height / 2 - 36)).toBeLessThan(1); // Still centered.
});

test("the address is not printed on the page, and the button is an email link without scripts", async ({ page }) => {
  await page.goto("/");
  await expect(startButton(page)).toHaveAttribute("href", `mailto:${EMAIL}?subject=Build%20Benefits%20inquiry`);
  await expect(page.locator("body")).not.toContainText(EMAIL);
});

const dialog = (page: Page) => page.getByRole("dialog", { name: "Let’s start a conversation" });
const copyButton = (page: Page) => dialog(page).getByRole("button", { name: "Copy email address" });

test("the pop-up is where the address can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await startButton(page).click();
  await expect(dialog(page)).toContainText(EMAIL);
  await expect(dialog(page).getByRole("link", { name: "Use my default email app" })).toHaveAttribute("href", /^mailto:/);
  await copyButton(page).click();
  await expect(dialog(page).getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  await expect(dialog(page).getByRole("status")).toBeEmpty();
});

test("the pop-up closes with the X, Escape or a click outside, and can be opened again", async ({ page }) => {
  await page.goto("/");
  const closers = [
    () => dialog(page).getByRole("button", { name: "Close" }).click(),
    () => page.keyboard.press("Escape"),
    () => page.mouse.click(5, 300),
  ];
  for (const close of closers) {
    await startButton(page).click();
    await expect(dialog(page)).toBeVisible();
    await close();
    await expect(dialog(page)).toBeHidden();
    await expect(startButton(page)).toBeFocused();
  }
});

test("dragging to select the address does not close the pop-up", async ({ page }) => {
  await page.goto("/");
  await startButton(page).click();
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
  await startButton(page).click();
  await copyButton(page).click();
  await expect(dialog(page).getByRole("status")).toContainText("Copying is blocked in this browser");
});

test("the pop-up fits narrow phones and keeps its size after copying", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/");
    await startButton(page).click();
    const box = (await dialog(page).boundingBox())!;
    const address = (await dialog(page).getByText(EMAIL).boundingBox())!;
    const icon = (await copyButton(page).boundingBox())!;
    expect(address.x + address.width, `${width}px`).toBeLessThanOrEqual(icon.x);
    expect(icon.x + icon.width, `${width}px`).toBeLessThanOrEqual(box.x + box.width - 20);
    await copyButton(page).click();
    await expect(dialog(page).getByRole("status")).toHaveText("Copied");
    expect((await dialog(page).boundingBox())!.height, `${width}px`).toBe(box.height);
  }
});

test("the header's Contact button stays inside the margin on phones", async ({ page }) => {
  for (const width of [320, 360, 375]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/");
    await jumpTo(page, PAST_HERO);
    await expect(header(page)).toHaveAttribute("data-state", "cta");
    // The logo is still shrinking when the button arrives, so wait for the header to settle.
    const rightEdge = () => headerContact(page).evaluate((a) => a.getBoundingClientRect().right);
    await expect.poll(rightEdge, { message: `${width}px` }).toBeLessThanOrEqual(width - 23);
  }
});

test("buttons stay navy and lift under the pointer", async ({ page }) => {
  await page.goto("/");
  await jumpTo(page, PAST_HERO);
  await expect(header(page)).toHaveAttribute("data-state", "cta");
  await expect(header(page)).toHaveCSS("height", "72px"); // It moves until the header has shrunk.
  await headerContact(page).hover();
  await expect(headerContact(page)).toHaveCSS("translate", "0px -3px");
  await startButton(page).hover();
  await expect(startButton(page)).toHaveCSS("translate", "0px -3px");
  await expect(startButton(page)).toHaveCSS("background-color", "rgb(15, 31, 75)");
});

test("the full logo with its tagline shows at the top, then the short one once the page scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const home = header(page).getByRole("link", { name: "Build Benefits" });
  const [full, short] = [home.locator("img"), home.locator("svg")];
  await expect(full).toHaveCSS("opacity", "1");
  await expect(short).toHaveCSS("opacity", "0");
  expect(await full.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  await jumpTo(page, 200);
  await expect(header(page)).toHaveCSS("height", "72px");
  await expect(full).toHaveCSS("opacity", "0");
  await expect(short).toHaveCSS("opacity", "1");
});

test("the headline fills the page width on wide screens, in two lines", async ({ page }) => {
  for (const width of [821, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const { share, lines } = await page.getByRole("heading", { level: 1 }).evaluate((h1) => {
      const words = [...h1.querySelectorAll(":scope > span")].map((s) => s.getBoundingClientRect());
      const right = Math.max(...words.map((w) => w.right));
      return { share: (right - h1.getBoundingClientRect().left) / h1.clientWidth, lines: new Set(words.map((w) => w.top)).size };
    });
    expect(share, `${width}px`).toBeGreaterThan(0.95);
    expect(share, `${width}px`).toBeLessThanOrEqual(1);
    expect(lines, `${width}px`).toBe(2);
  }
});

test("each section starts in the color the last one ended in", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    // Only the backgrounds should be compared, and the decorative lines cross from one section into the next.
    await page.addStyleTag({ content: "[data-contour] { display: none !important; }" });
    const edges = await page.locator("main > *").evaluateAll((all) => all.map((el) => el.getBoundingClientRect().bottom));
    for (const edge of edges) {
      const strip = await page.screenshot({ fullPage: true, clip: { x: 4, y: Math.round(edge) - 3, width: 1, height: 6 } });
      const jump = await page.evaluate(async (data) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const context = new OffscreenCanvas(1, image.height).getContext("2d")!;
        context.drawImage(image, 0, 0);
        const at = (y: number) => context.getImageData(0, y, 1, 1).data;
        return Math.max(...[0, 1, 2].map((i) => Math.abs(at(0)[i] - at(image.height - 1)[i])));
      }, strip.toString("base64"));
      expect(jump, `${width}px wide, at ${Math.round(edge)}px`).toBeLessThan(8);
    }
  }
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
    const fits = await page.getByRole("heading", { level: 1 }).evaluate((h1) => h1.scrollWidth <= h1.clientWidth);
    expect(fits, `${width}px`).toBe(true);
  }
});

test("on phones the tagline sits under the header on two lines", async ({ page }) => {
  for (const width of [320, 375, 430, 768]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const main = page.getByRole("main");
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
  await expect(header(page)).toHaveAttribute("data-state", "cta");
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
    const button = (await startButton(page).boundingBox())!;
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
  for (const width of [375, 821, 1280]) {
    test(`#contact lands clear of the header at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 500 });
      await page.goto("/#contact");
      const heading = page.locator("#contact h2");
      await expect(heading).toBeInViewport();
      let last = NaN;
      await expect.poll(async () => {
        const { y } = (await heading.boundingBox())!;
        const still = y === last;
        last = y;
        return still;
      }, { intervals: [250] }).toBe(true); // Wait for the page to stop moving.
      const bar = (await header(page).boundingBox())!;
      expect(last).toBeGreaterThan(bar.y + bar.height);
    });
  }
  test("all copy and the contact button are visible", async ({ page }) => {
    await page.goto("/");
    for (const heading of await page.getByRole("heading").all()) {
      await expect(heading).toHaveCSS("opacity", "1");
    }
    for (const item of await page.locator("[data-reveal]").all()) {
      await expect(item).toHaveCSS("opacity", "1");
    }
    await expect(startButton(page)).toBeVisible();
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
