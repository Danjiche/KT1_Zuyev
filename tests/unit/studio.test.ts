import { describe, expect, test } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { humanizeDbError } from "@/lib/error-messages";
import LessonCard, {
  formatLessonDateTime,
  type LiveLesson,
} from "@/components/LessonCard";

describe("humanizeDbError — преобразование ошибок базы данных", () => {
  test("возвращает понятное сообщение при переполнении группы (P0001)", () => {
    expect(humanizeDbError("P0001: Не осталось свободных мест")).toContain(
      "все места на это занятие уже заняты",
    );
  });

  test("возвращает сообщение при повторной записи (duplicate key)", () => {
    expect(
      humanizeDbError('duplicate key value violates unique constraint "bookings_pkey"'),
    ).toContain("Вы уже записаны на это занятие");
  });

  test("возвращает сообщение при нарушении политик безопасности RLS (42501)", () => {
    expect(
      humanizeDbError("new row violates row-level security policy (42501)"),
    ).toContain("Недостаточно прав");
  });

  test("возвращает сообщение при неверном логине или пароле", () => {
    expect(humanizeDbError("Invalid login credentials")).toContain(
      "Неверный email или пароль",
    );
  });

  test("возвращает общее сообщение при неизвестной ошибке или null", () => {
    expect(humanizeDbError(null)).toContain(
      "Произошла ошибка при обращении к базе данных",
    );
  });
});

describe("LessonCard и форматирование расписания", () => {
  const sampleLesson: LiveLesson = {
    id: "lesson-101",
    title: "Гончарный круг для начинающих",
    teacher: "Анна Соколова",
    starts_at: "2026-12-15T15:00:00.000Z",
    duration_minutes: 90,
    capacity: 6,
    price: 2500,
    description: "Базовый мастер-класс по работе за гончарным кругом.",
    freeSeats: 4,
  };

  test("formatLessonDateTime форматирует дату и время в локали ru-RU", () => {
    const formatted = formatLessonDateTime(sampleLesson.starts_at);
    expect(formatted).toContain("15");
    expect(formatted).toContain(":");
  });

  test("LessonCard корректно рендерит данные занятия и ссылку", () => {
    const html = renderToStaticMarkup(
      createElement(LessonCard, { lesson: sampleLesson }),
    );

    expect(html).toContain("Гончарный круг для начинающих");
    expect(html).toContain("Мастер: Анна Соколова");
    expect(html).toContain("Свободно мест: 4 из 6");
    expect(html).toContain("90 мин");
    expect(html).toContain("2500 ₽");
    expect(html).toContain('href="/lessons/lesson-101"');
  });
});

import BookingButton from "@/components/BookingButton";

describe("BookingButton — состояние кнопки при отсутствии мест", () => {
  test("блокирует кнопку (disabled), когда свободных мест 0", () => {
    const html = renderToStaticMarkup(createElement(BookingButton, { freeSeats: 0 }));
    expect(html).toContain("disabled");
    expect(html).toContain("Мест нет");
  });
});
