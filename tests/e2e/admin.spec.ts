import { execFileSync } from "node:child_process";
import { expect, test, type Page } from "@playwright/test";
import { register, uniqueEmail } from "./helpers";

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
  await page.goto("/ru/admin/products/new");

  // A mistake is shown at its field and does not clear the form.
  await page.getByLabel("Название на русском").fill(name);
  await page.getByLabel("Название на кыргызском").fill(name);
  await page.getByLabel("Адрес страницы").fill("cushion-kyrchyn");
  await page.getByLabel("Категория").selectOption({ label: "Стулья" });
  await page.getByLabel("Артикул").fill(slug);
  await page.getByLabel("Цена, сом", { exact: true }).fill("12500,505");
  await page.getByLabel("Остаток").fill("7");
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Проверьте цену")).toBeVisible();
  await page.getByLabel("Цена, сом", { exact: true }).fill("12500,50");
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Такой адрес уже занят")).toBeVisible();
  await expect(page.getByLabel("Название на русском")).toHaveValue(name);

  await page.getByLabel("Адрес страницы").fill(slug);
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page).toHaveURL(/\/admin\/products\/\d+$/);
  const productUrl = page.url();
  await page.getByRole("link", { name: "Товары", exact: true }).click();
  await page.getByRole("link", { name: "Добавить товар" }).click();
  await expect(page).toHaveURL(/\/products\/new$/);
  await expect(
    page.getByRole("textbox", { name: "Название на русском" }),
  ).toHaveValue("");
  await page.goto(productUrl);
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
  const photo = { name: "photo.png", mimeType: "image/png", buffer: PHOTO };
  await files.setInputFiles([photo, photo]);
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
  await page.getByRole("link", { name: number }).click();
  for (const action of [
    "Подтвердить",
    "Начать сборку",
    "Отправить",
    "Отметить доставленным",
  ]) {
    await page.getByRole("button", { name: action }).click();
  }
  await expect(page.getByRole("heading", { name: "История" })).toBeVisible();
  // The badge and the history. The left list of orders stays in the page hidden.
  await expect(
    page.getByText("Доставлен", { exact: true }).filter({ visible: true }),
  ).toHaveCount(2);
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
