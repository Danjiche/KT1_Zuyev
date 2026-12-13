import Link from "next/link";
import { redirect } from "next/navigation";
import { createClassAction } from "@/app/actions";
import AppHeader from "@/components/AppHeader";
import LessonCard, { type LiveLesson } from "@/components/LessonCard";
import LessonRecommender from "@/components/LessonRecommender";
import { humanizeDbError } from "@/lib/error-messages";
import { createClient } from "@/lib/supabase/server";

interface HomePageProps {
  searchParams: Promise<{ state?: string; llm?: string; notice?: string; formError?: string }>;
}

export default async function SchedulePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  const role: "student" | "admin" = profile?.role === "admin" ? "admin" : "student";
  const userName = profile?.full_name || user.email || "Пользователь";

  const forcedState = params.state;
  let lessons: LiveLesson[] = [];
  let loadError: string | null = null;

  if (forcedState === "error") {
    loadError = "Не удалось загрузить расписание с сервера. Проверьте подключение и попробуйте снова.";
  } else if (forcedState !== "empty" && forcedState !== "loading") {
    const { data: classesData, error } = await supabase
      .from("classes")
      .select("id, title, teacher, starts_at, duration_minutes, capacity, price, description")
      .order("starts_at", { ascending: true });

    if (error) {
      loadError = humanizeDbError(error.message);
    } else if (classesData) {
      lessons = await Promise.all(
        classesData.map(async (item) => {
          const { data: freeSeats } = await supabase.rpc("free_seats", {
            p_class_id: item.id,
          });
          return {
            ...item,
            freeSeats: typeof freeSeats === "number" ? freeSeats : item.capacity,
          };
        })
      );
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader activePath="/" userName={userName} role={role} />

      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="mb-6 flex flex-col gap-2">
          <h1 className="text-display font-semibold text-ink">Расписание занятий</h1>
          <p className="text-body text-secondary">
            {role === "admin"
              ? "Управление расписанием студии: добавление, редактирование и удаление мастер-классов"
              : "Живое расписание студии: выберите мастер-класс и забронируйте свободное место"}
          </p>
        </div>

        {params.notice && (
          <div className="mb-6 rounded-control border border-success bg-surface p-4 text-body font-medium text-success shadow-card">
            {params.notice}
          </div>
        )}

        {role === "student" && <LessonRecommender forcedState={params.llm} />}

        {role === "admin" && (
          <section className="mb-8 rounded-card border border-line bg-surface p-6 shadow-card">
            <h2 className="mb-4 text-title font-semibold text-ink">Добавить новое занятие</h2>

            {params.formError && (
              <div role="alert" className="mb-4 rounded-control border border-danger bg-canvas p-4 text-body text-danger">
                {params.formError}
              </div>
            )}

            <form action={createClassAction} className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="title" className="text-caption font-medium text-ink">Название занятия</label>
                <input id="title" name="title" type="text" required placeholder="Например, Ваза на гончарном круге" className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="teacher" className="text-caption font-medium text-ink">Мастер</label>
                <input id="teacher" name="teacher" type="text" required placeholder="Имя преподавателя" className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="startsAt" className="text-caption font-medium text-ink">Дата и время начала</label>
                <input id="startsAt" name="startsAt" type="datetime-local" required className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col gap-1">
                  <label htmlFor="capacity" className="text-caption font-medium text-ink">Мест</label>
                  <input id="capacity" name="capacity" type="number" min={1} max={30} defaultValue={4} required className="rounded-control border border-line bg-surface px-2 py-2 text-body text-ink" />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="durationMinutes" className="text-caption font-medium text-ink">Минут</label>
                  <input id="durationMinutes" name="durationMinutes" type="number" min={30} defaultValue={120} required className="rounded-control border border-line bg-surface px-2 py-2 text-body text-ink" />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="price" className="text-caption font-medium text-ink">Цена ₽</label>
                  <input id="price" name="price" type="number" min={0} defaultValue={2900} required className="rounded-control border border-line bg-surface px-2 py-2 text-body text-ink" />
                </div>
              </div>

              <div className="flex flex-col gap-1 md:col-span-2">
                <label htmlFor="description" className="text-caption font-medium text-ink">Описание программы</label>
                <input id="description" name="description" type="text" placeholder="Краткое описание мастер-класса" className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
              </div>

              <div className="md:col-span-2">
                <button type="submit" className="rounded-control bg-primary px-6 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
                  Создать занятие
                </button>
              </div>
            </form>
          </section>
        )}

        {forcedState === "loading" && (
          <div className="flex flex-col gap-6" aria-label="Загрузка расписания">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
                <div className="h-4 w-40 rounded-control bg-muted" />
                <div className="h-6 w-64 max-w-full rounded-control bg-muted" />
                <div className="h-4 w-48 max-w-full rounded-control bg-muted" />
              </div>
            ))}
          </div>
        )}

        {loadError && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-danger bg-surface p-6 shadow-card">
            <h2 className="text-title font-semibold text-danger">Ошибка загрузки данных</h2>
            <p className="text-body text-secondary">{loadError}</p>
            <Link href="/" className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
              Повторить
            </Link>
          </section>
        )}

        {!loadError && forcedState !== "loading" && lessons.length === 0 && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
            <h2 className="text-title font-semibold text-ink">В расписании пока нет занятий</h2>
            <p className="text-body text-secondary">
              {role === "admin"
                ? "Добавьте первый мастер-класс через форму выше."
                : "Администратор скоро добавит новые занятия на неделю."}
            </p>
            <Link href="/" className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
              Обновить расписание
            </Link>
          </section>
        )}

        {!loadError && forcedState !== "loading" && lessons.length > 0 && (
          <section className="flex flex-col gap-6" aria-label="Список занятий">
            {lessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
