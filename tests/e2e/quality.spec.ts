import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { register } from "./helpers";

async function expectAccessible(page: import("@playwright/test").Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map((n) => n.html)]),
  ).toEqual([]);
}

for (const path of [
  "/ru",
  "/ky/catalog",
  "/ru/product/cushion-kyrchyn",
  "/ru/cart",
  "/ru/login",
  "/ky/register",
  "/ru/delivery",
  "/ru/missing",
]) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      // The browser itself reports the 404 status of the missing page.
      if (message.type() === "error" && !message.text().includes("404")) {
        problems.push(message.text());
      }
    });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectAccessible(page);
    expect(problems).toEqual([]);
  });
}

test("pages of a customer have no accessibility violations", async ({
  page,
}) => {
  await register(page);
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectAccessible(page);

  await page.goto("/ru/product/cushion-kyrchyn");
  await page.getByRole("button", { name: "В корзину" }).click();
  await expect(page.getByText("В корзине: 1 шт.")).toBeVisible();
  await page.goto("/ru/checkout");
  await page.getByRole("button", { name: "Подтвердить заказ" }).click();
  await expect(page.getByText("Заполните это поле").first()).toBeVisible();
  await expectAccessible(page);
});

test("search engines get translations and no private pages", async ({
  page,
  request,
}) => {
  await page.goto("/ky/catalog?color=green&page=2");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/ky\/catalog$/,
  );
  await expect(page.locator('link[hreflang="ru"]')).toHaveAttribute(
    "href",
    /\/ru\/catalog$/,
  );

  await page.goto("/ky");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/ky$/,
  );

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/ky/product/cushion-kyrchyn</loc>");
  expect(sitemap).not.toMatch(/admin|account|checkout/);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /ky/admin");
});

test("security headers are sent", async ({ request }) => {
  const headers = (await request.get("/ru")).headers();
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
