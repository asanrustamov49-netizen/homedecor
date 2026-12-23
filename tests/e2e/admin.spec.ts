import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { expectAccessible, register, uniqueEmail } from "./helpers";

// A valid 2×2 PNG.
const PHOTO = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==",
  "base64",
);

async function signInAsAdmin(page: Page) {
  const email = uniqueEmail();
  await register(page, email);
  await expect(page).toHaveURL(/\/ru\/account$/);
  execFileSync(process.execPath, ["db/admin-grant.mts", email], {
    env: { ...process.env, DATABASE_URL_UNPOOLED: process.env.DATABASE_URL },
  });
}

test("a customer does not see the admin area", async ({ page }) => {
  await register(page);
  await expect(page).toHaveURL(/\/ru\/account$/);
  await page.goto("/ru/admin/products");
  await expect(page.getByText("Страница не найдена")).toBeVisible();
  await expect(page.getByText("Добавить товар")).toHaveCount(0);
});

test("an administrator adds a product and delivers an order", async ({
  page,
}) => {
  test.slow();
  const slug = `e2e-stool-${Date.now()}`;
  const name = `Табурет ${slug.slice(-6)}`;
  await signInAsAdmin(page);
  await page.goto("/ru/admin/products");
  await page.getByRole("button", { name: "Добавить товар" }).click();
  const dialog = page.getByRole("dialog", { name: "Новый товар" });
  await expect(dialog.getByText("Что продаёте?")).toBeVisible();
  await expectAccessible(page);
  const photo = { name: "photo.png", mimeType: "image/png", buffer: PHOTO };
  await dialog.getByLabel("Добавить фото").setInputFiles(photo);
  await expect(dialog.getByRole("img", { name: "Фото 1" })).toBeVisible();

  // A mistake is shown at its field and does not clear the form.
  await page.getByLabel("Название на русском").fill(name);
  await page.getByLabel("Название на кыргызском").fill(name);
  await expect(page.getByLabel("Адрес страницы")).toHaveValue(/^taburet-/);
  await page.getByLabel("Адрес страницы").fill("cushion-kyrchyn");
  await dialog.getByRole("button", { name: "Далее" }).click();
  await expect(dialog.getByText("Заполните это поле")).toBeVisible();
  await dialog.getByText("Стулья", { exact: true }).click();
  await dialog.getByRole("button", { name: "Далее" }).click();
  await expect(dialog.getByLabel("Артикул")).toHaveValue("CUSHION-KYRCHYN-1");
  await dialog.getByLabel("Артикул").fill(slug);
  await dialog.getByRole("radio", { name: "Синий" }).press("Space");
  await expectAccessible(page);
  await page.getByLabel("Цена, сом", { exact: true }).fill("12500,505");
  await page.getByLabel("Остаток").fill("7");
  await dialog.getByRole("button", { name: "Далее" }).click();
  await expect(page.getByText("Проверьте цену")).toBeVisible();
  await page.getByLabel("Цена, сом", { exact: true }).fill("12500,50");
  await dialog.getByRole("button", { name: "Далее" }).click();
  const heading = dialog.getByRole("heading", { name: "Расскажите о товаре" });
  await expect(heading).toBeFocused();

  // A filled window is not closed by an accidental key.
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Назад" }).last().click();
  await expect(heading).toBeVisible();
  await dialog.getByRole("button", { name: "Добавить товар" }).click();
  await expect(page.getByText("Такой адрес уже занят")).toBeVisible();
  await expect(page.getByLabel("Название на русском")).toHaveValue(name);

  await page.getByLabel("Адрес страницы").fill(slug);
  await dialog.getByRole("button", { name: "Далее" }).click();
  await expect(
    dialog.getByRole("heading", { name: "Сколько стоит" }),
  ).toBeFocused();
  // The second click of a double click does not skip a step.
  await dialog.getByRole("button", { name: "Далее" }).dblclick();
  await expect(heading).toBeVisible();
  await dialog.getByRole("button", { name: "Добавить товар" }).click();
  await expect(dialog.getByText("Товар добавлен")).toBeVisible();
  await dialog.getByRole("button", { name: "Добавить ещё один" }).click();
  await expect(page.getByLabel("Название на русском")).toHaveValue("");
  await dialog.getByRole("button", { name: "Закрыть" }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole("link", { name }).click();
  await expect(page).toHaveURL(/\/admin\/products\/\d+$/);
  await expect(page.getByLabel("Цена, сом", { exact: true })).toHaveValue(
    "12500,50",
  );

  // Photos: a wrong file, two uploads, order by keyboard, removal.
  const files = page.getByLabel("Добавить фото");
  await files.setInputFiles({
    name: "photo.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("not a photo"),
  });
  await expect(page.getByText("Нужен файл JPEG")).toBeVisible();
  await files.setInputFiles(photo);
  await expect(page.getByRole("img", { name: "Фото 2" })).toBeVisible();
  await expect(files).toBeEnabled();
  const firstSrc = await page
    .getByRole("img", { name: "Фото 1" })
    .getAttribute("src");
  await page
    .getByRole("button", { name: "Фото 1: переместить позже" })
    .press("Enter");
  await expect(page.getByRole("img", { name: "Фото 2" })).toHaveAttribute(
    "src",
    firstSrc as string,
  );
  await page.getByRole("button", { name: "Удалить фото 2" }).click();
  await page.getByRole("button", { name: "Удалить", exact: true }).click();
  await expect(page.getByRole("img", { name: "Фото 2" })).toHaveCount(0);

  // An unsaved change is not lost by an accidental click.
  await page.getByLabel("Описание на русском").fill("Черновик");
  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("link", { name: "Сводка" }).click();
  await expect(page).toHaveURL(/\/admin\/products\/\d+$/);
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Изменения сохранены")).toBeVisible();
  // Saving clears the cache, and no page may depend on a full one.
  for (const [path, text] of [
    ["", "Соберите комнату мечты"],
    ["/catalog/sofas", "Диван «Арашан»"],
    ["/product/sofa-arashan", "Диван «Арашан»"],
  ]) {
    const response = await page.request.get(`/ru${path}`);
    expect(response.status(), path).toBe(200);
    expect(await response.text(), path).toContain(text);
  }

  // The shop shows the product at once, and it can be ordered.
  await page.getByRole("link", { name: "Открыть на сайте" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(page.getByRole("main")).toContainText("12 500,50 сом");
  await expect(page.getByRole("main")).toContainText("Черновик");
  await page.getByRole("button", { name: "В корзину" }).click();
  await expect(page.getByText("В корзине: 1 шт.")).toBeVisible();
  await page.goto("/ru/checkout");
  await page.getByLabel("Телефон").fill("0555 123 456");
  await page.getByLabel("Город или село").fill("Бишкек");
  await page.getByLabel("Адрес").fill("ул. Токтогула, 1");
  await page.getByRole("button", { name: "Подтвердить заказ" }).click();
  await expect(page).toHaveURL(/\/account\/orders\/\d+/);
  const number = await page.getByRole("heading", { level: 1 }).innerText();

  await page.goto("/ru/admin/orders");
  await page.getByLabel("Номер, телефон или имя").fill(number);
  await page.getByRole("button", { name: "Найти" }).click();
  // The first step is done right in the list.
  await page.getByRole("button", { name: `Подтвердить: ${number}` }).click();
  await expect(
    page.getByRole("button", { name: `Начать сборку: ${number}` }),
  ).toBeVisible();
  await page.getByRole("link", { name: number }).click();
  await expect(page).toHaveURL(/\/admin\/orders\/\d+$/);
  // The exact name: the hidden list has "Начать сборку: HD-…".
  for (const action of [
    "Начать сборку",
    "Отправить",
    "Отметить доставленным",
  ]) {
    await page.getByRole("button", { name: action, exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: "История" })).toBeVisible();
  // The badge, the progress and the history. The left list of orders stays in the page hidden.
  await expect(
    page.getByText("Доставлен", { exact: true }).filter({ visible: true }),
  ).toHaveCount(3);
  await expect(
    page.getByRole("button", { name: "Отменить заказ" }),
  ).toHaveCount(0);

  // The test product leaves the shop.
  await page.goto("/ru/admin/products");
  await page.getByLabel("Название или артикул").fill(slug);
  await page.getByRole("button", { name: "Найти" }).click();
  await page.getByRole("link", { name }).click();
  await page.getByRole("button", { name: "Снять с продажи" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Снять с продажи" })
    .click();
  await expect(page).toHaveURL(/\/admin\/products$/);
  await page.goto(`/ru/product/${slug}`);
  await expect(page.getByText("Страница не найдена")).toBeVisible();
});

test("the admin pages are accessible", async ({ page }) => {
  test.slow();
  await signInAsAdmin(page);
  for (const path of ["", "/orders", "/products?state=low", "/categories"]) {
    await page.goto(`/ru/admin${path}`, { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { level: 1 }).filter({ visible: true }),
    ).toBeVisible();
    await expectAccessible(page);
  }
});

test("a photo of one colour is shown only with that colour", async ({
  page,
}) => {
  const path = "/ru/product/sofa-karakol";
  const photos = page.getByRole("main").getByRole("listitem").getByRole("img");
  await signInAsAdmin(page);

  const response = await page.request.get("/api/v1/products/sofa-karakol");
  const { images, variants } = await response.json();
  const image = images.at(-1);
  const bind = (variantId: number | null) =>
    page.evaluate(
      async ([id, value]) =>
        (
          await fetch(`/api/v1/admin/images/${id}`, {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ variantId: value }),
          })
        ).status,
      [image.id, variantId],
    );
  const src = encodeURIComponent(image.url);
  const bound = photos.and(page.locator(`[src*="${src}&w="]`)).first();

  expect(await bind(variants[1].id)).toBe(200);
  await page.goto(`${path}?variant=${variants[1].id}`);
  await expect(bound).toBeAttached();
  await page.goto(`${path}?variant=${variants[0].id}`);
  await expect(page.getByRole("button", { name: "В корзину" })).toBeVisible();
  await expect(bound).toHaveCount(0);

  await page.goto("/ru/account");
  expect(await bind(null)).toBe(200);
});
