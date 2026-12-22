import type { Page } from "@playwright/test";

export const PASSWORD = "correct horse";

export function uniqueEmail() {
  return `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

export async function register(
  page: Page,
  email = uniqueEmail(),
  from = "/ru/register",
) {
  await page.goto(from);
  await page.getByLabel("Имя").fill("Айбек");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Пароль", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Создать аккаунт" }).click();
}
