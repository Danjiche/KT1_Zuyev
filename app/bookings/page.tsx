import Link from "next/link";
import { redirect } from "next/navigation";
import { cancelBookingAction, rescheduleBookingAction } from "@/app/actions";
import AppHeader from "@/components/AppHeader";
import { formatLessonDateTime } from "@/components/LessonCard";
import { humanizeDbError } from "@/lib/error-messages";
import { createClient } from "@/lib/supabase/server";

interface BookingsPageProps {
  searchParams: Promise<{ notice?: string; error?: string }>;
}

export default async function BookingsPage({ searchParams }: BookingsPageProps) {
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

  const { data: bookings, error } = await supabase
    .from("bookings")
    .select("id, status, class_id, user_id, classes(id, title, teacher, starts_at), profiles(full_name)")
    .order("created_at", { ascending: false });

  const { data: allClasses } = await supabase
    .from("classes")
    .select("id, title, starts_at")
    .order("starts_at", { ascending: true });

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader activePath="/bookings" userName={userName} role={role} />

      <main className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="mb-6">
          <h1 className="text-display font-semibold text-ink">
            {role === "admin" ? "Все записи учеников" : "Мои записи"}
          </h1>
          <p className="text-body text-secondary">
            {role === "admin"
              ? "Администратор видит все бронирования в студии (RLS политика для роли admin)"
              : "Управляйте своими записями: перенесите на другое время или отмените бронь"}
          </p>
        </div>

        {params.notice && (
          <div className="mb-6 rounded-control border border-success bg-surface p-4 text-body font-medium text-success shadow-card">
            {params.notice}
          </div>
        )}

        {params.error && (
          <div role="alert" className="mb-6 rounded-control border border-danger bg-surface p-4 text-body text-danger shadow-card">
            {params.error}
          </div>
        )}

        {error && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-danger bg-surface p-6 shadow-card">
            <h2 className="text-title font-semibold text-danger">Не удалось загрузить записи</h2>
            <p className="text-body text-secondary">{humanizeDbError(error.message)}</p>
            <Link href="/bookings" className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
              Повторить
            </Link>
          </section>
        )}

        {!error && (!bookings || bookings.length === 0) && (
          <section className="flex flex-col items-start gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
            <h2 className="text-title font-semibold text-ink">Записей пока нет</h2>
            <p className="text-body text-secondary">
              {role === "admin"
                ? "Ни один ученик ещё не записался на мастер-классы."
                : "Выберите свободный мастер-класс в расписании и забронируйте место."}
            </p>
            <Link href="/" className="rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover">
              Перейти в расписание
            </Link>
          </section>
        )}

        {!error && bookings && bookings.length > 0 && (
          <section className="flex flex-col gap-4" aria-label="Список записей">
            {bookings.map((booking) => {
              const lessonInfo = Array.isArray(booking.classes) ? booking.classes[0] : booking.classes;
              const studentInfo = Array.isArray(booking.profiles) ? booking.profiles[0] : booking.profiles;

              return (
                <article key={booking.id} className="flex flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
                  <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
                    <div className="space-y-1">
                      <p className="text-caption text-secondary">
                        {lessonInfo?.starts_at ? formatLessonDateTime(lessonInfo.starts_at) : "Дата уточняется"}
                      </p>
                      <h2 className="text-title font-semibold text-ink">{lessonInfo?.title ?? "Занятие"}</h2>
                      <p className="text-body text-secondary">
                        Мастер: {lessonInfo?.teacher ?? "—"}
                        {role === "admin" && studentInfo?.full_name ? ` · Ученик: ${studentInfo.full_name}` : ""}
                      </p>
                    </div>

                    <span className="self-start rounded-control bg-muted px-4 py-2 text-caption font-medium text-success md:self-center">
                      {booking.status}
                    </span>
                  </div>

                  {role === "student" && (
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                      <form action={rescheduleBookingAction} className="flex flex-wrap items-center gap-2">
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <select name="newClassId" aria-label="Выберите новое занятие" defaultValue={booking.class_id} className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink">
                          {(allClasses ?? []).map((cls) => (
                            <option key={cls.id} value={cls.id}>
                              {cls.title} ({formatLessonDateTime(cls.starts_at)})
                            </option>
                          ))}
                        </select>
                        <button type="submit" className="rounded-control border border-line bg-canvas px-4 py-2 text-body font-medium text-ink transition-colors hover:bg-muted">
                          Перенести
                        </button>
                      </form>

                      <form action={cancelBookingAction}>
                        <input type="hidden" name="bookingId" value={booking.id} />
                        <button type="submit" className="rounded-control border border-danger bg-canvas px-4 py-2 text-body font-medium text-danger transition-colors hover:bg-muted">
                          Отменить запись
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
