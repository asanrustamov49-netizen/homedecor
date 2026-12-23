import { expect, test } from "@playwright/test";
import { expectAccessible } from "./helpers";

test("a guest goes from the home page to a product", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/ru$/);
  await page.getByRole("link", { name: "Смотреть каталог" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Каталог");

  await page.getByRole("checkbox", { name: "Бархат" }).check();
  await expect(page).toHaveURL(/material=velvet/);
  await page.getByLabel("Сортировка").selectOption("price_asc");
  await expect(page).toHaveURL(/sort=price_asc/);
  await expect(page).toHaveURL(/material=velvet/);

  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Бархат" })).toBeChecked();
  await page.goBack();
  await expect(page).not.toHaveURL(/sort=price_asc/);
  await expect(page.getByLabel("Сортировка")).toHaveValue("featured");

  await page.getByRole("link", { name: "Диван «Арашан»" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Диван «Арашан»",
  );
});

test("the language switcher keeps the page and its filters", async ({
  page,
}) => {
  await page.goto("/ru/catalog?color=green");
  await page.getByRole("link", { name: "Кыргызча" }).click();
  await expect(page).toHaveURL(/\/ky\/catalog\?color=green$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ky");
  await expect(page.getByRole("checkbox", { name: "Жашыл" })).toBeChecked();
});

test("changing a filter returns to the first page", async ({ page }) => {
  await page.goto("/ru/catalog?page=2");
  await expect(page.getByText("2 из 3")).toBeVisible();
  await page.getByRole("checkbox", { name: "Только в наличии" }).check();
  await expect(page).toHaveURL(/inStock=1/);
  await expect(page).not.toHaveURL(/page=/);
});

test("choosing a variant changes the address and survives a reload", async ({
  page,
}) => {
  await page.goto("/ru/product/pendant-tash-rabat");
  await page.getByRole("link", { name: "Чёрный" }).click();
  await expect(page).toHaveURL(/variant=\d+/);
  await page.reload();
  await expect(page.getByRole("link", { name: "Чёрный" })).toHaveAttribute(
    "aria-current",
    "true",
  );
});

test("search explains an empty result", async ({ page }) => {
  await page.goto("/ru");
  await page.getByRole("searchbox").fill("трактор");
  await page.getByRole("searchbox").press("Enter");
  await expect(page.getByText("Ничего не нашлось")).toBeVisible();
});

test("an unknown address shows a translated 404 page", async ({ page }) => {
  const response = await page.goto("/ky/nothing-here");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("Барак табылган жок")).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
});

test("the phone menu opens, navigates and closes", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/ru");
  await page.getByRole("button", { name: "Открыть меню" }).click();
  const menu = page.getByRole("dialog");
  await menu.getByRole("link", { name: "Стулья" }).click();
  await expect(page).toHaveURL(/\/catalog\/chairs$/);
  await expect(menu).toBeHidden();
});

test("a product is three clicks away from the home page", async ({ page }) => {
  await page.goto("/ru");
  await page
    .getByRole("main")
    .getByRole("link", { name: "Диваны и кресла" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Диваны и кресла",
  );
  await page.getByRole("link", { name: "Диван «Арашан»" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Диван «Арашан»",
  );
  await page.getByRole("button", { name: "В корзину" }).click();
  await expect(page.getByText("В корзине: 1 шт.")).toBeVisible();
});

test("the price on the room photo leads to that product", async ({ page }) => {
  await page.goto("/ru");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Комод «Арсланбоб» 58.900 сом/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/product\/sideboard-arslanbob$/);
});

test("the buy button is on the first screen of a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/ru/product/sofa-arashan");
  const button = page.getByRole("button", { name: "В корзину" });
  await expect(button).toBeInViewport({ ratio: 1 });
  await button.click();
  await page.getByRole("link", { name: "Перейти в корзину" }).click();
  await expect(
    page.getByRole("link", { name: "Оформить заказ" }),
  ).toBeInViewport({ ratio: 1 });
});

test("search suggests products by colour while typing", async ({ page }) => {
  await page.goto("/ru");
  // Also when the visitor types before the page has come alive.
  await page.getByRole("searchbox").fill("зеленые диваны");
  const dialog = page.getByRole("dialog", { name: "Поиск товаров" });
  await dialog.getByRole("link", { name: "Диван «Арашан»" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/\/product\/sofa-arashan$/);
});

test("a chosen filter can be removed above the products", async ({ page }) => {
  await page.goto("/ru/catalog/sofas?color=green&inStock=1");
  await page.getByRole("link", { name: "Убрать фильтр: Зелёный" }).click();
  await expect(page).toHaveURL(/\/catalog\/sofas\?inStock=1$/);
  await expect(
    page.getByRole("checkbox", { name: "Зелёный" }),
  ).not.toBeChecked();
  await expect(
    page.getByRole("checkbox", { name: "Только в наличии" }),
  ).toBeChecked();
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`pages and languages change with motion: ${reducedMotion}`, async ({
    page,
  }) => {
    const isAnimated = reducedMotion === "no-preference";
    await page.emulateMedia({ reducedMotion });
    // window.name survives the full page load of a language change.
    await page.addInitScript(() => {
      addEventListener("pagereveal", (event) => {
        if (event.viewTransition) window.name += " language";
      });
      const watch = () => {
        const isMoving = document
          .getAnimations()
          .some(
            (animation) =>
              animation instanceof CSSAnimation &&
              animation.animationName === "rise",
          );
        if (isMoving && !window.name.includes("page")) window.name += " page";
        requestAnimationFrame(watch);
      };
      watch();
    });
    const motion = () => page.evaluate(() => window.name.trim());

    await page.goto("/ru/catalog");
    await page.getByRole("link", { name: "Диван «Арашан»" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Диван «Арашан»",
    );
    await expect.poll(motion).toBe(isAnimated ? "page" : "");

    await page.getByRole("link", { name: "Кыргызча" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ky");
    await expect.poll(motion).toBe(isAnimated ? "page language" : "");
  });
}

test("the next page of the catalog glides back to the first row", async ({
  page,
}) => {
  await page.goto("/ru/catalog");
  const next = page.getByRole("link", { name: "Вперёд" });
  await next.scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const positions = new Set<number>();
    addEventListener("scroll", () => {
      positions.add(Math.round(scrollY));
      document.body.dataset.steps = String(positions.size);
    });
  });
  await next.click();
  await expect(page.getByText("2 из 3")).toBeAttached();
  await expect(
    page.getByRole("status").filter({ hasText: "33 товара" }),
  ).toBeInViewport();
  const steps = await page.locator("body").getAttribute("data-steps");
  expect(Number(steps)).toBeGreaterThan(5);
});

test("the header and filters keep their places in both languages", async ({
  page,
}) => {
  const places = async (path: string) => {
    await page.goto(path);
    await expect(page.locator("main article").first()).toBeVisible();
    return page
      .locator("header form, header a:visible, main form label:visible")
      .evaluateAll((elements) =>
        elements
          .filter((element) => !element.matches(".sr-only"))
          .map((element) => {
            const { x, y, width } = element.getBoundingClientRect();
            return [x, y, width].map(Math.round).join(" ");
          }),
      );
  };
  expect(await places("/ky/catalog")).toEqual(await places("/ru/catalog"));
});

test("the sorting list works from the keyboard", async ({ page }) => {
  await page.goto("/ru/catalog");
  const sorting = page.getByLabel("Сортировка");
  // Until the page has loaded, the list is hidden and cannot take the focus.
  await expect(sorting).toBeVisible();
  await sorting.focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("option", { name: "Новые" })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/sort=newest/);
});

test("the product photos move with the arrows", async ({ page }) => {
  await page.goto("/ru/product/sofa-naryn");
  const previous = page.getByRole("button", { name: "Предыдущее фото" });
  await expect(previous).toBeDisabled();
  await page.getByRole("button", { name: "Следующее фото" }).click();
  await expect(previous).toBeEnabled();
  await expect(
    page.getByRole("button", { name: "Показать фото 2" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("a hint names the button under the cursor", async ({ page }) => {
  await page.goto("/ru/product/sofa-naryn");
  const hint = page.locator(".hint");
  await page.getByRole("button", { name: "Следующее фото" }).hover();
  await expect(hint).toHaveText("Следующее фото");
  await page.keyboard.press("Escape");
  await expect(hint).toHaveCount(0);
  await page.getByRole("button", { name: "Больше" }).focus();
  await expect(hint).toHaveText("Больше");
});

test("a hint names the colour on a product card", async ({ page }) => {
  // High enough to see the colours without scrolling, which hides a hint.
  await page.setViewportSize({ width: 1280, height: 1200 });
  await page.goto("/ru/catalog");
  const colour = page.locator("article [data-hint-swatch]:visible").first();
  const box = (await colour.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator(".hint")).toHaveText(
    (await colour.getAttribute("data-hint"))!,
  );
});

test("the search opens in the middle of the screen", async ({ page }) => {
  await page.goto("/ru");
  const field = page.getByRole("searchbox");
  await field.click();
  const dialog = page.getByRole("dialog", { name: "Поиск товаров" });
  await expect(dialog.getByRole("searchbox")).toBeFocused();
  await expect(dialog.getByRole("link", { name: "Освещение" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: /сом$/ })).toHaveCount(6);
  await expectAccessible(page);
  const box = await dialog.boundingBox();
  const screen = page.viewportSize();
  expect(box!.x + box!.width / 2).toBeCloseTo(screen!.width / 2, -1);
  expect(box!.y + box!.height / 2).toBeCloseTo(screen!.height / 2, -1);

  await dialog.getByRole("searchbox").fill("трактор");
  await expect(dialog.getByText("Ничего не нашлось")).toBeVisible();
  await dialog.getByRole("searchbox").fill("лампа");
  await expect(dialog.getByRole("link", { name: /^Показать/ })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(dialog.getByRole("link").first()).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(dialog.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=/);
  await expect(dialog).toHaveCount(0);
  await expect(field).toHaveValue("лампа");

  // The words of the page can be corrected, Escape leaves them as they were.
  await field.click();
  await expect(dialog.getByRole("searchbox")).toHaveValue("лампа");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Найти" })).toBeFocused();
});
