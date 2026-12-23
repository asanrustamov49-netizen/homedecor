import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { PASSWORD, register, uniqueEmail } from "./helpers";

const MAILBOX = "node_modules/.cache/homedecor-mail";

async function findResetLink(email: string) {
  for (const file of (await readdir(MAILBOX)).reverse()) {
    const letter = JSON.parse(await readFile(path.join(MAILBOX, file), "utf8"));
    if (letter.to === email) {
      return new URL(letter.text.match(/http\S+/)[0]);
    }
  }
  throw new Error("The letter was not found");
}

test("a guest returns to the requested page after registration", async ({
  page,
}) => {
  await page.goto("/ru/account/profile");
  await expect(page).toHaveURL(/\/ru\/login\?next=/);
  await page
    .getByRole("main")
    .getByRole("link", { name: "Создать аккаунт" })
    .click();
  await expect(page).toHaveURL(/\/ru\/register\?next=/);
  await register(page, uniqueEmail(), page.url());
  await expect(page).toHaveURL(/\/ru\/account\/profile$/);

  await page.getByLabel("Телефон").fill("0555 123 456");
  await page.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByText("Изменения сохранены")).toBeVisible();
  await expect(page.getByLabel("Телефон")).toHaveValue("+996555123456");
});

test("a login link cannot lead to another site", async ({ page }) => {
  await register(
    page,
    uniqueEmail(),
    "/ru/register?next=//example.com/account",
  );
  await expect(page).toHaveURL(/localhost:\d+\/ru\/account$/);
});

test("going back after logout does not show personal data", async ({
  page,
}) => {
  const email = uniqueEmail();
  await register(page, email);
  await expect(page.getByText(email)).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Профиль" }).click();
  await expect(page.getByLabel("Email")).toHaveValue(email);
  await page.getByRole("link", { name: "Обзор" }).click();
  await page.getByRole("button", { name: "Выйти" }).click();
  await expect(page).toHaveURL(/\/ru$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByText(email)).toHaveCount(0);
});

test("a forgotten password can be replaced", async ({ page }) => {
  const email = uniqueEmail();
  await register(page, email);
  await page.getByRole("button", { name: "Выйти" }).click();
  await expect(page).toHaveURL(/\/ru$/);

  await page.goto("/ru/forgot-password");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Отправить ссылку" }).click();
  await expect(page.getByText("письмо со ссылкой")).toBeVisible();
  await expect.poll(() => findResetLink(email).catch(() => null)).toBeTruthy();

  const link = await findResetLink(email);
  await page.goto(`${link.pathname}${link.hash}`);
  await page.getByLabel("Новый пароль").fill("another horse");
  await page.getByRole("button", { name: "Сохранить пароль" }).click();
  await expect(page.getByText("Пароль изменён")).toBeVisible();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Войти", exact: true })
    .click();

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page.getByText("Неверный email или пароль")).toBeVisible();
  await page.getByLabel("Пароль", { exact: true }).fill("another horse");
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page).toHaveURL(/\/ru\/account$/);
});

test("form errors are shown at the fields", async ({ page }) => {
  await page.goto("/ky/register");
  await page.getByRole("button", { name: "Аккаунт ачуу" }).click();
  await expect(page.getByLabel("Аты")).toBeFocused();
  await expect(page.getByText("Бул талааны толтуруңуз").first()).toBeVisible();
});

test("the demo buttons open the shop and the admin area", async ({ page }) => {
  await page.goto("/ru/login");
  await page.getByRole("button", { name: "Войти как пользователь" }).click();
  await expect(page).toHaveURL(/\/ru\/account$/);
  await page.getByRole("button", { name: "Выйти" }).click();
  await expect(page.getByRole("link", { name: "Войти" }).first()).toBeVisible();
  await page.goto("/ru/register");
  await page.getByRole("button", { name: "Войти как админ" }).click();
  await expect(page).toHaveURL(/\/ru\/admin$/);
  await expect(page.getByRole("heading", { name: "Сводка" })).toBeVisible();
});
