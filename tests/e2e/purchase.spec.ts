import { expect, test, type Page } from "@playwright/test";
import { expectAccessible, register } from "./helpers";

const CUSHION = "/ru/product/cushion-kyrchyn";

async function addToCart(page: Page, path = CUSHION) {
  await page.goto(path);
  await page.getByRole("button", { name: "В корзину" }).click();
  await expect(page.getByText("В корзине: 1 шт.")).toBeVisible();
}

async function fillCheckout(page: Page) {
  await page.getByLabel("Телефон").fill("0555 123 456");
  await page.getByLabel("Город или село").fill("Бишкек");
  await page.getByLabel("Адрес").fill("ул. Токтогула, 1");
}

const submit = (page: Page) =>
  page.getByRole("button", { name: "Подтвердить заказ" });

test("a guest fills the cart, signs up and orders", async ({ page }) => {
  await addToCart(page);
  await page.getByRole("link", { name: "Корзина, товаров: 1" }).click();
  // The product page has the same button until the cart opens.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Корзина");
  await page.getByRole("button", { name: "Больше" }).click();
  await expect(page.getByRole("main")).toContainText("3 800");

  await page.getByRole("link", { name: "Оформить заказ" }).click();
  await expect(page).toHaveURL(/\/ru\/login\?next=/);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Создать аккаунт" })
    .click();
  await expect(page).toHaveURL(/\/ru\/register\?next=/);
  await register(page, undefined, page.url());

  await expect(page).toHaveURL(/\/ru\/checkout$/);
  await expect(page.getByLabel("Имя")).toHaveValue("Айбек");
  await expect(page.getByText("Подушка «Кырчын» × 2")).toBeVisible();
  await submit(page).click();
  await expect(page.getByLabel("Телефон")).toBeFocused();

  await fillCheckout(page);
  await submit(page).dblclick();
  await expect(page).toHaveURL(/\/account\/orders\/\d+\?created=1$/);
  await expect(page.getByText("Заказ принят")).toBeVisible();
  await expect(page.getByRole("main")).toContainText("4 300");

  const sections = page.getByRole("navigation", { name: "Личный кабинет" });
  await sections.getByRole("link", { name: "Обзор" }).click();
  await expect(
    page.getByRole("heading", { name: "Здравствуйте, Айбек" }),
  ).toBeVisible();
  await expect(page.getByRole("list", { name: "Этапы заказа" })).toBeVisible();
  await expect(page.getByText("Адрес прошлой доставки")).toBeVisible();
  await expectAccessible(page);
  await sections.getByRole("link", { name: "Заказы" }).click();
  await expect(page.getByRole("link", { name: /^HD-\d+$/ })).toHaveCount(1);
  await expect(
    page.getByRole("link", { name: "Корзина", exact: true }),
  ).toBeVisible();
});

test("a repeated order after a lost connection is not doubled", async ({
  page,
}) => {
  await register(page);
  await expect(page).toHaveURL(/\/account$/);
  await addToCart(page);
  await page.goto("/ru/checkout");
  await fillCheckout(page);

  // The server creates the order, but the answer does not reach the browser.
  await page.route(
    "**/api/v1/orders",
    async (route) => {
      await route.fetch();
      await route.abort();
    },
    { times: 1 },
  );
  await submit(page).click();
  await expect(page.getByText("Нет связи с сервером")).toBeVisible();
  await submit(page).click();
  await expect(page).toHaveURL(/\/account\/orders\/\d+\?created=1$/);

  const orderUrl = page.url();
  await page.goto("/ru/account/orders");
  await expect(page.getByRole("link", { name: /^HD-\d+$/ })).toHaveCount(1);

  // Another customer cannot open this order.
  await page.context().clearCookies();
  await register(page);
  await expect(page).toHaveURL(/\/account$/);
  await page.goto(orderUrl);
  await expect(page.getByText("Страница не найдена")).toBeVisible();
});

test("an expired session on checkout is explained", async ({ page }) => {
  await register(page);
  await expect(page).toHaveURL(/\/account$/);
  await addToCart(page);
  await page.goto("/ru/checkout");
  await fillCheckout(page);
  await page.context().clearCookies();
  await submit(page).click();
  await expect(page.getByText("Сессия закончилась")).toBeVisible();
});

test("favorites and the cart of a guest survive a reload", async ({ page }) => {
  await addToCart(page);
  const heart = page
    .getByRole("main")
    .getByRole("button", { name: "Подушка «Кырчын»: в избранном" })
    .first();
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");

  await page.goto("/ru/favorites");
  await expect(
    page.getByRole("link", { name: "Подушка «Кырчын»" }),
  ).toBeVisible();
  await page.goto("/ru/cart");
  await page.getByRole("button", { name: "Удалить: Подушка" }).click();
  await expect(page.getByText("В корзине пусто")).toBeVisible();
});

test("a failed favorite goes back", async ({ page }) => {
  await register(page);
  await expect(page).toHaveURL(/\/account$/);
  await page.goto(CUSHION);
  await page.route("**/api/v1/favorites", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
  const heart = page
    .getByRole("main")
    .getByRole("button", { name: "Подушка «Кырчын»: в избранном" })
    .first();
  await page.waitForLoadState("networkidle");
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "false");
});

test("the cart works while localStorage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  });
  await addToCart(page);
  await page.getByRole("link", { name: "Корзина, товаров: 1" }).click();
  await expect(
    page.getByRole("link", { name: "Подушка «Кырчын»" }),
  ).toBeVisible();
});

test("the next order remembers the phone and the address", async ({ page }) => {
  await register(page);
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText("Выберите что-нибудь для дома")).toBeVisible();
  await expectAccessible(page);
  await addToCart(page);
  await page.goto("/ru/checkout");
  await fillCheckout(page);
  await submit(page).click();
  await expect(page).toHaveURL(/\/account\/orders\/\d+\?created=1$/);

  await addToCart(page);
  await page.goto("/ru/checkout");
  await expect(page.getByLabel("Телефон")).toHaveValue("+996555123456");
  await expect(page.getByLabel("Адрес")).toHaveValue("ул. Токтогула, 1");
  await submit(page).click();
  await expect(page).toHaveURL(/\/account\/orders\/\d+\?created=1$/);
});
