import { redirect } from "next/navigation";
import AppHeader from "@/components/AppHeader";
import BookingButton from "@/components/BookingButton";
import { createBookingAction } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";

interface LessonPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; success?: string }>;
}

export default async function LessonDetailPage({ params, searchParams }: LessonPageProps) {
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

  const userName = profile?.full_name || user.email || "Ученик";
  const role = profile?.role === "admin" ? "admin" : "student";

  const { data: lesson, error } = await supabase
    .from("classes")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !lesson) {
    console.error("[LessonDetailPage] Failed to fetch lesson:", { id, error });
    throw new Error(`Занятие с идентификатором "${id}" не найдено или имеет неверный формат`);
  }

  const { data: freeSeatsData } = await supabase.rpc("free_seats", {
    p_class_id: lesson.id,
  });
  const freeSeats = typeof freeSeatsData === "number" ? freeSeatsData : lesson.capacity;

  const { data: existingBooking } = await supabase
    .from("bookings")
    .select("id")
    .eq("class_id", lesson.id)
    .eq("user_id", user.id)
    .maybeSingle();

  const formattedDate = new Date(lesson.starts_at).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-bg">
      <AppHeader activePath="/" userName={userName} role={role} />

      <main className="mx-auto max-w-3xl px-4 py-8">
        <a
          href="/"
          className="mb-6 inline-flex items-center text-small font-medium text-muted hover:text-ink"
        >
          ← Вернуться к расписанию
        </a>

        <div className="rounded-card border border-line bg-surface p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-pill bg-accent-soft px-3 py-1 text-small font-medium text-accent">
              Мастер-класс
            </span>
            <span className="text-small font-medium text-muted">
              Свободно мест: {freeSeats} из {lesson.capacity}
            </span>
          </div>

          <h1 className="mb-2 text-h1 font-semibold text-ink">{lesson.title}</h1>
          <p className="mb-6 text-body text-muted">{formattedDate}</p>

          {lesson.description && (
            <p className="mb-6 text-body leading-relaxed text-ink">{lesson.description}</p>
          )}

          {query.error && (
            <div className="mb-4 rounded-control border border-danger/30 bg-danger/10 p-3 text-small text-danger">
              {query.error}
            </div>
          )}

          {query.success && (
            <div className="mb-4 rounded-control border border-success/30 bg-success/10 p-3 text-small text-success">
              {query.success}
            </div>
          )}

          <div className="border-t border-line pt-6">
            <h2 className="mb-3 text-h2 font-medium text-ink">Запись на мастер-класс</h2>

            {existingBooking ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-control bg-bg p-4">
                <p className="text-body text-ink">Вы уже записаны на это занятие.</p>
                <a
                  href="/bookings"
                  className="rounded-control bg-primary px-4 py-2 text-small font-medium text-on-primary transition-colors hover:bg-primary-hover"
                >
                  Перейти в «Мои записи»
                </a>
              </div>
            ) : (
              <form action={createBookingAction}>
                <input type="hidden" name="class_id" value={lesson.id} />
                <BookingButton freeSeats={freeSeats} />
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
