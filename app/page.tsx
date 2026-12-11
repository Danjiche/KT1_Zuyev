import Link from "next/link";
import AppHeader from "@/components/AppHeader";
import LessonCard from "@/components/LessonCard";
import { getUpcomingLessons } from "@/lib/mock-schedule";

type PageState = "success" | "loading" | "empty" | "error";

interface HomePageProps {
  searchParams: Promise<{ state?: string }>;
}

function resolveState(raw?: string): PageState {
  if (raw === "loading" || raw === "empty" || raw === "error") {
    return raw;
  }
  return "success";
}

export default async function SchedulePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const state = resolveState(params.state);
  const lessons = state === "success" ? getUpcomingLessons() : [];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader activePath="/" />

      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-display font-semibold text-ink">
              Расписание занятий
            </h1>
            <p className="text-body text-secondary">
              Выберите подходящий мастер-класс и запишитесь онлайн без переписки
            </p>
          </div>
        </div>

        {state === "loading" && (
          <div className="flex flex-col gap-4" aria-label="Загрузка расписания">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 shadow-card md:p-6"
              >
                <div className="h-4 w-40 rounded-control bg-muted" />
                <div className="h-6 w-64 max-w-full rounded-control bg-muted" />
                <div className="h-4 w-48 max-w-full rounded-control bg-muted" />
              </div>
            ))}
          </div>
        )}

        {state === "empty" && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
            <h2 className="text-title font-semibold text-ink">
              На этой неделе занятий нет
            </h2>
            <p className="text-body text-secondary">
              Все места на текущие мастер-классы разобрали или расписание ещё обновляется.
            </p>
            <Link
              href="/"
              className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
            >
              Показать ближайшие занятия
            </Link>
          </section>
        )}

        {state === "error" && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-danger bg-surface p-6 shadow-card">
            <h2 className="text-title font-semibold text-danger">
              Не удалось загрузить расписание
            </h2>
            <p className="text-body text-secondary">
              Проверьте соединение с интернетом и попробуйте обновить список занятий.
            </p>
            <Link
              href="/"
              className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
            >
              Повторить
            </Link>
          </section>
        )}

        {state === "success" && (
          <section className="flex flex-col gap-4" aria-label="Список занятий">
            {lessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
