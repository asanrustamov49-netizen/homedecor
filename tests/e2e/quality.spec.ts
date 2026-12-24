import { expect, test } from "@playwright/test";
import { expectAccessible, register } from "./helpers";

for (const path of [
  "/ru",
  "/ky/catalog",
  "/ru/product/cushion-kyrchyn",
  "/ru/cart",
  "/ky/favorites",
  "/ru/about",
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
    // React reports a page that differs from the HTML of the server this way.
    page.on("pageerror", (error) => problems.push(error.message));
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

test("missing pages answer 404", async ({ request }) => {
  for (const [path, title] of [
    ["/ru/product/none", "Страница не найдена"],
    ["/ky/product/none", "Барак табылган жок"],
    ["/ky/catalog/none", "Барак табылган жок"],
    ["/ru/unknown", "Страница не найдена"],
  ]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    const html = await response.text();
    expect(html, path).toContain(title);
    expect(html, path).toContain('<meta name="robots" content="noindex"');
  }
  const product = await request.get("/ky/product/cushion-kyrchyn");
  expect(product.status()).toBe(200);
  // Translations are named once, in the page itself.
  expect(product.headers()["link"] ?? "").not.toContain("hreflang");
  expect(await product.text()).toContain('"@type":"BreadcrumbList"');
});

test("security headers are sent", async ({ request }) => {
  const headers = (await request.get("/ru")).headers();
  expect(headers["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("the cart is loaded ahead only when somebody reaches for it", async ({
  page,
}) => {
  const ahead: string[] = [];
  page.on("request", (request) => {
    const { pathname, searchParams } = new URL(request.url());
    if (searchParams.has("_rsc")) {
      ahead.push(pathname);
    }
  });

  await page.goto("/ru");
  await expect.poll(() => ahead).toContain("/ru/catalog");
  await page.waitForLoadState("networkidle");
  expect(ahead).not.toContain("/ru/cart");
  expect(ahead).not.toContain("/ru/login");

  await page.getByRole("link", { name: /^Корзина/ }).hover();
  await expect.poll(() => ahead).toContain("/ru/cart");
});
