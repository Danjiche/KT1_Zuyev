import { test, expect } from "@playwright/test";

test.describe("Глина · Студия — базовые и ключевые E2E сценарии", () => {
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

  test("ключевой сценарий: вход ученика → запись на занятие → проверка счётчика и «Моих записей» → отмена", async ({
    page,
  }) => {
    const email = process.env.TEST_STUDENT_EMAIL;
    const password = process.env.TEST_STUDENT_PASSWORD;
    test.skip(!email || !password, "Не заданы TEST_STUDENT_EMAIL и TEST_STUDENT_PASSWORD");

    // 1. Вход под тестовым учеником
    await page.goto("/login");
    await page.getByLabel("Электронная почта").fill(email!);
    await page.getByLabel("Пароль").fill(password!);
    await page.getByRole("button", { name: "Войти" }).click();

    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { name: "Расписание занятий" })).toBeVisible();

    // 2. Выбираем занятие, где свободно хотя бы 1 место
    const availableSeatsBadge = page.getByText(/Свободно мест: [1-9]\d* из \d+/).first();
    await expect(availableSeatsBadge).toBeVisible();

    const badgeText = (await availableSeatsBadge.textContent()) ?? "";
    const match = badgeText.match(/Свободно мест: (\d+) из (\d+)/);
    expect(match).not.toBeNull();
    const seatsBefore = Number(match![1]);
    const totalSeats = Number(match![2]);

    // Переходим в карточку этого занятия
    const lessonCard = page.locator("article", { has: availableSeatsBadge }).first();
    const lessonTitle = ((await lessonCard.locator("h2, h3").first().textContent()) ?? "").trim();
    await lessonCard.getByRole("link").first().click();

    await expect(page).toHaveURL(/\/lessons\/.+/);

    // 3. Нажимаем «Записаться на занятие»
    await page.getByRole("button", { name: "Записаться на занятие" }).click();

    // 4. Проверяем сообщение об успехе и уменьшение счётчика на 1
    await expect(page.getByText("Вы успешно записаны на занятие!")).toBeVisible();
    await expect(
      page.getByText(`Свободно мест: ${seatsBefore - 1} из ${totalSeats}`),
    ).toBeVisible();

    // 5. Переходим в «Мои записи» и проверяем наличие брони
    await page.getByRole("link", { name: "Перейти в «Мои записи»" }).click();
    await expect(page).toHaveURL(/\/bookings/);
    if (lessonTitle) {
      await expect(page.getByRole("heading", { name: lessonTitle }).first()).toBeVisible();
    }

    // 6. Очистка после теста: отменяем созданную запись, чтобы вернуть место в расписание
    const bookingCard = lessonTitle
      ? page.locator("article", { hasText: lessonTitle }).first()
      : page.locator("article").first();
    await bookingCard.getByRole("button", { name: "Отменить запись" }).click();
    await expect(page.getByText("Запись отменена, место снова свободно.")).toBeVisible();
  });
});
