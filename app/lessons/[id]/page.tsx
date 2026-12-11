import Link from "next/link";
import AppHeader from "@/components/AppHeader";
import { formatLessonDateTime } from "@/components/LessonCard";
import { getLessonById } from "@/lib/mock-schedule";

type LessonPageState = "success" | "loading" | "error";
type FormState = "idle" | "success" | "error";

interface LessonDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ state?: string; form?: string }>;
}

function resolvePageState(raw?: string): LessonPageState {
  if (raw === "loading" || raw === "error") {
    return raw;
  }
  return "success";
}

function resolveFormState(raw?: string): FormState {
  if (raw === "success" || raw === "error") {
    return raw;
  }
  return "idle";
}

export default async function LessonDetailPage({
  params,
  searchParams,
}: LessonDetailPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const state = resolvePageState(query.state);
  const formState = resolveFormState(query.form);
  const lesson = state === "success" ? getLessonById(id) : undefined;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader activePath="/" />

      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="mb-6">
          <Link
            href="/"
            className="text-caption font-medium text-secondary transition-colors hover:text-ink"
          >
            ← Вернуться к расписанию
          </Link>
        </div>

        {state === "loading" && (
          <section
            aria-label="Загрузка занятия"
            className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card"
          >
            <div className="h-4 w-48 rounded-control bg-muted" />
            <div className="h-8 w-72 max-w-full rounded-control bg-muted" />
            <div className="h-16 w-full rounded-control bg-muted" />
          </section>
        )}

        {state === "error" && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-danger bg-surface p-6 shadow-card">
            <h1 className="text-title font-semibold text-danger">
              Не удалось загрузить информацию о занятии
            </h1>
            <p className="text-body text-secondary">
              Попробуйте обновить карточку занятия или вернитесь в общее расписание.
            </p>
            <Link
              href={`/lessons/${id}`}
              className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
            >
              Повторить
            </Link>
          </section>
        )}

        {state === "success" && !lesson && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
            <h1 className="text-title font-semibold text-ink">
              Занятие не найдено
            </h1>
            <p className="text-body text-secondary">
              Возможно, мастер-класс уже прошёл или ссылка устарела.
            </p>
            <Link
              href="/"
              className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
            >
              Перейти к расписанию
            </Link>
          </section>
        )}

        {state === "success" && lesson && (
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
              <p className="text-caption text-secondary">
                {formatLessonDateTime(lesson.startsAt)} · {lesson.durationMinutes} мин
              </p>
              <h1 className="text-display font-semibold text-ink">
                {lesson.title}
              </h1>
              <p className="text-body text-secondary">{lesson.description}</p>

              <div className="flex flex-wrap gap-4 border-t border-line pt-4 text-body">
                <span className="rounded-control bg-muted px-4 py-2 text-ink">
                  Мастер: {lesson.teacher}
                </span>
                <span className="rounded-control bg-muted px-4 py-2 text-ink">
                  Свободных мест: {lesson.spotsLeft}
                </span>
                <span className="rounded-control bg-muted px-4 py-2 font-semibold text-ink">
                  Стоимость: {lesson.price} ₽
                </span>
              </div>
            </section>

            <section className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
              <h2 className="text-title font-semibold text-ink">
                Запись на занятие
              </h2>

              {formState === "error" && (
                <div
                  role="alert"
                  className="flex flex-col gap-2 rounded-control border border-danger bg-canvas p-4"
                >
                  <p className="text-body font-semibold text-danger">
                    Не удалось отправить заявку на запись
                  </p>
                  <p className="text-caption text-secondary">
                    Проверьте имя и телефон и нажмите кнопку отправки ещё раз.
                  </p>
                </div>
              )}

              {formState === "success" ? (
                <div className="flex flex-col items-start gap-4 rounded-control border border-success bg-canvas p-4">
                  <p className="text-body font-semibold text-success">
                    Вы успешно записаны на занятие «{lesson.title}»
                  </p>
                  <p className="text-caption text-secondary">
                    Детали и статус бронирования уже доступны в разделе «Мои записи».
                  </p>
                  <Link
                    href="/bookings"
                    className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
                  >
                    Открыть «Мои записи»
                  </Link>
                </div>
              ) : (
                <form action={`/lessons/${lesson.id}`} method="get" className="flex flex-col gap-4">
                  <input type="hidden" name="form" value="success" />
                  <div className="flex flex-col gap-1">
                    <label htmlFor="student-name" className="text-caption font-medium text-ink">
                      Ваше имя
                    </label>
                    <input
                      id="student-name"
                      name="name"
                      type="text"
                      required
                      defaultValue="Алексей Зуев"
                      className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="student-phone" className="text-caption font-medium text-ink">
                      Телефон для связи
                    </label>
                    <input
                      id="student-phone"
                      name="phone"
                      type="tel"
                      required
                      defaultValue="+7 999 123-45-67"
                      className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="submit"
                      className="rounded-control bg-primary px-6 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
                    >
                      Записаться на занятие
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
