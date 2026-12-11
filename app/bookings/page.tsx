import Link from "next/link";
import AppHeader from "@/components/AppHeader";
import { formatLessonDateTime } from "@/components/LessonCard";
import { getMockBookings } from "@/lib/mock-schedule";

type PageState = "success" | "loading" | "empty" | "error";

interface BookingsPageProps {
  searchParams: Promise<{ state?: string }>;
}

function resolveState(raw?: string): PageState {
  if (raw === "loading" || raw === "empty" || raw === "error") {
    return raw;
  }
  return "success";
}

export default async function BookingsPage({ searchParams }: BookingsPageProps) {
  const params = await searchParams;
  const state = resolveState(params.state);
  const bookings = state === "success" ? getMockBookings() : [];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader activePath="/bookings" />

      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="mb-6">
          <h1 className="text-display font-semibold text-ink">Мои записи</h1>
          <p className="text-body text-secondary">
            Предстоящие мастер-классы, на которые вы записались
          </p>
        </div>

        {state === "loading" && (
          <div className="flex flex-col gap-4" aria-label="Загрузка записей">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card"
              >
                <div className="h-4 w-40 rounded-control bg-muted" />
                <div className="h-6 w-64 max-w-full rounded-control bg-muted" />
                <div className="h-4 w-32 rounded-control bg-muted" />
              </div>
            ))}
          </div>
        )}

        {state === "empty" && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
            <h2 className="text-title font-semibold text-ink">
              У вас пока нет активных записей
            </h2>
            <p className="text-body text-secondary">
              Выберите свободный мастер-класс в расписании и забронируйте место.
            </p>
            <Link
              href="/"
              className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
            >
              Перейти в расписание
            </Link>
          </section>
        )}

        {state === "error" && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-danger bg-surface p-6 shadow-card">
            <h2 className="text-title font-semibold text-danger">
              Не удалось загрузить ваши записи
            </h2>
            <p className="text-body text-secondary">
              Попробуйте обновить страницу, чтобы увидеть актуальный статус бронирований.
            </p>
            <Link
              href="/bookings"
              className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
            >
              Повторить
            </Link>
          </section>
        )}

        {state === "success" && (
          <section className="flex flex-col gap-4" aria-label="Список моих записей">
            {bookings.map((booking) => (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-card border border-line bg-surface p-4 shadow-card md:flex-row md:items-center md:p-6"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-caption text-secondary">
                    {formatLessonDateTime(booking.startsAt)}
                  </p>
                  <h2 className="truncate text-title font-semibold text-ink">
                    {booking.lessonTitle}
                  </h2>
                  <p className="text-body text-secondary">
                    Мастер: {booking.teacher}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-4">
                  <span
                    className={`rounded-control px-4 py-2 text-caption font-medium ${
                      booking.status === "Подтверждена"
                        ? "bg-muted text-success"
                        : "bg-muted text-ink"
                    }`}
                  >
                    {booking.status}
                  </span>
                  <Link
                    href={`/lessons/${booking.lessonId}`}
                    className="rounded-control border border-line bg-canvas px-4 py-2 text-body font-medium text-ink transition-colors hover:bg-muted"
                  >
                    О занятии
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
