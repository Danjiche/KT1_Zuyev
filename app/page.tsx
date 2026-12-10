import LessonCard from "@/components/LessonCard";
import { getUpcomingLessons } from "@/lib/mock-schedule";

// Список зависит от текущего времени, поэтому не кэшируем при сборке.
export const dynamic = "force-dynamic";

export const metadata = { title: "Расписание занятий" };

export default function SchedulePage() {
  const lessons = getUpcomingLessons();

  return (
    <main style={{ maxWidth: "44rem", margin: "0 auto", padding: "2rem 1rem" }}>
      <h1 style={{ fontSize: "1.75rem", margin: "0 0 0.5rem" }}>Расписание занятий</h1>
      <p style={{ margin: "0 0 1.5rem", color: "#555" }}>Ближайшие занятия студии</p>

      {lessons.length === 0 ? (
        <p>Ближайших занятий пока нет.</p>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {lessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </ul>
      )}
    </main>
  );
}
