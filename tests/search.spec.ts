import { expect, test } from "@playwright/test";
import { services, site } from "../src/content";

// Set for the tests' build in playwright.config.ts.
const SITE = "https://site.example";

test("the home page names its one official address", async ({ page }) => {
  await page.goto("/?from=somewhere");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`^${SITE}/`));
});

test("the brand guide stays out of search and does not claim the home page's address", async ({ page }) => {
  await page.goto("/brand");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test("search engines may read the site and are shown the sitemap", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  const rules = await robots.text();
  expect(rules).toContain("Allow: /");
  expect(rules).not.toContain("Disallow"); // A blocked page's "noindex" would never be read.
  expect(rules).toContain(`Sitemap: ${SITE}/sitemap.xml`);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const addresses = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(addresses).toEqual([SITE]);
});

test("the business details match the page and leave the email address out", async ({ page, request }) => {
  await page.goto("/");
  const text = (await page.locator('script[type="application/ld+json"]').textContent({ timeout: 5000 }))!;
  expect(text).not.toContain("@gmail.com");
  const [business, website] = JSON.parse(text)["@graph"];
  expect(business).toMatchObject({ "@type": "Organization", name: site.name, url: SITE });
  expect(business.makesOffer.map((offer: { itemOffered: { name: string } }) => offer.itemOffered.name)).toEqual(
    services.items.map((item) => item.name),
  );
  expect(website).toMatchObject({ "@type": "WebSite", name: site.name, publisher: { "@id": business["@id"] } });

  expect(business.logo).toMatch(new RegExp(`^${SITE}/`));
  const logo = await request.get(new URL(business.logo).pathname);
  expect(logo.headers()["content-type"]).toBe("image/png");
});
