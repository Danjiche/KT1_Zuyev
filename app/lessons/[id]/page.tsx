import Link from "next/link";
import { redirect } from "next/navigation";
import { createBookingAction, deleteClassAction, updateClassAction } from "@/app/actions";
import AppHeader from "@/components/AppHeader";
import { formatLessonDateTime } from "@/components/LessonCard";
import { humanizeDbError } from "@/lib/error-messages";
import { createClient } from "@/lib/supabase/server";

interface LessonDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ formError?: string; formSuccess?: string }>;
}

export default async function LessonDetailPage({ params, searchParams }: LessonDetailPageProps) {
  const { id } = await params;
  const query = await searchParams;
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

  const { data: lesson, error } = await supabase
    .from("classes")
    .select("id, title, teacher, starts_at, duration_minutes, capacity, price, description")
    .eq("id", id)
    .maybeSingle();

  const { data: freeSeatsRaw } = lesson
    ? await supabase.rpc("free_seats", { p_class_id: lesson.id })
    : { data: 0 };

  const freeSeats = typeof freeSeatsRaw === "number" ? freeSeatsRaw : 0;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader activePath="/" userName={userName} role={role} />

      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="mb-6">
          <Link href="/" className="text-caption font-medium text-secondary transition-colors hover:text-ink">
            ← Вернуться к расписанию
          </Link>
        </div>

        {error && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-danger bg-surface p-6 shadow-card">
            <h1 className="text-title font-semibold text-danger">Ошибка загрузки занятия</h1>
            <p className="text-body text-secondary">{humanizeDbError(error.message)}</p>
            <Link href="/" className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
              К расписанию
            </Link>
          </section>
        )}

        {!error && !lesson && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
            <h1 className="text-title font-semibold text-ink">Занятие не найдено</h1>
            <p className="text-body text-secondary">Возможно, оно было удалено администратором или ссылка устарела.</p>
            <Link href="/" className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
              Перейти к расписанию
            </Link>
          </section>
        )}

        {!error && lesson && (
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
              <p className="text-caption text-secondary">
                {formatLessonDateTime(lesson.starts_at)} · {lesson.duration_minutes} мин
              </p>
              <h1 className="text-display font-semibold text-ink">{lesson.title}</h1>
              <p className="text-body text-secondary">{lesson.description}</p>

              <div className="flex flex-wrap gap-4 border-t border-line pt-4 text-body">
                <span className="rounded-control bg-muted px-4 py-2 text-ink">Мастер: {lesson.teacher}</span>
                <span className="rounded-control bg-muted px-4 py-2 text-ink">Свободно мест: {freeSeats} из {lesson.capacity}</span>
                <span className="rounded-control bg-muted px-4 py-2 font-semibold text-ink">Стоимость: {lesson.price} ₽</span>
              </div>
            </section>

            {query.formError && (
              <div role="alert" className="rounded-control border border-danger bg-surface p-4 text-body text-danger shadow-card">
                {query.formError}
              </div>
            )}

            {query.formSuccess && (
              <div className="rounded-control border border-success bg-surface p-4 text-body font-medium text-success shadow-card">
                {role === "admin"
                  ? "Изменения в занятии успешно сохранены."
                  : "Вы успешно записаны на занятие! Проверить запись можно в разделе «Мои записи»."}
              </div>
            )}

            {role === "student" ? (
              <section className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
                <h2 className="text-title font-semibold text-ink">Запись на мастер-класс</h2>
                <p className="text-body text-secondary">
                  Вы входите как {userName}. Свободные места проверяются сервером в момент подтверждения.
                </p>

                <form action={createBookingAction} className="flex flex-wrap items-center gap-4">
                  <input type="hidden" name="classId" value={lesson.id} />
                  <button type="submit" className="rounded-control bg-primary px-6 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
                    Записаться на занятие
                  </button>
                  <Link href="/bookings" className="rounded-control border border-line bg-canvas px-4 py-2 text-body font-medium text-ink transition-colors hover:bg-muted">
                    Перейти в «Мои записи»
                  </Link>
                </form>
              </section>
            ) : (
              <section className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
                <h2 className="text-title font-semibold text-ink">Редактирование занятия (Администратор)</h2>

                <form action={updateClassAction} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <input type="hidden" name="classId" value={lesson.id} />

                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-title" className="text-caption font-medium text-ink">Название</label>
                    <input id="edit-title" name="title" type="text" required defaultValue={lesson.title} className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-teacher" className="text-caption font-medium text-ink">Мастер</label>
                    <input id="edit-teacher" name="teacher" type="text" required defaultValue={lesson.teacher} className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-capacity" className="text-caption font-medium text-ink">Всего мест</label>
                    <input id="edit-capacity" name="capacity" type="number" min={1} required defaultValue={lesson.capacity} className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="edit-price" className="text-caption font-medium text-ink">Стоимость ₽</label>
                    <input id="edit-price" name="price" type="number" min={0} required defaultValue={lesson.price} className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
                  </div>

                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label htmlFor="edit-description" className="text-caption font-medium text-ink">Описание</label>
                    <input id="edit-description" name="description" type="text" defaultValue={lesson.description} className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink" />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 md:col-span-2">
                    <button type="submit" className="rounded-control bg-primary px-6 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
                      Сохранить изменения
                    </button>
                  </div>
                </form>

                <form action={deleteClassAction} className="border-t border-line pt-4">
                  <input type="hidden" name="classId" value={lesson.id} />
                  <button type="submit" className="rounded-control border border-danger bg-canvas px-4 py-2 text-body font-medium text-danger transition-colors hover:bg-muted">
                    Удалить занятие
                  </button>
                </form>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
