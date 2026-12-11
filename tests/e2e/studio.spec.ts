import { test, expect } from "@playwright/test";

test.describe("Глина · Студия — базовые E2E сценарии", () => {
  test("серверный health-check маршрут возвращает ok: true", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body).toMatchObject({ ok: true });
  });

  test("неавторизованный пользователь при открытии главной страницы перенаправляется на /login", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole("heading", { name: "Вход в личный кабинет" }),
    ).toBeVisible();
  });

  test("форма входа и переключение на регистрацию ученика работают корректно", async ({
    page,
  }) => {
    await page.goto("/login");

    await expect(page.getByLabel("Электронная почта")).toBeVisible();
    await expect(page.getByLabel("Пароль")).toBeVisible();
    await expect(page.getByRole("button", { name: "Войти" })).toBeVisible();

    await page.getByRole("link", { name: "Зарегистрироваться как ученик" }).click();
    await expect(page).toHaveURL(/\/login\?mode=signup/);
    await expect(
      page.getByRole("button", { name: "Создать аккаунт" }),
    ).toBeVisible();
  });
});
