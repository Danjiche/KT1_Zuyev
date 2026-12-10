import type { Lesson } from "@/lib/mock-schedule";

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
  day: "numeric",
  month: "long",
});

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return dateFormat.format(new Date(y, m - 1, d));
}

export default function LessonCard({ lesson }: { lesson: Lesson }) {
  return (
    <li
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(7rem, 9rem) 1fr",
        gap: "0.25rem 1.5rem",
        padding: "1rem 0",
        borderBottom: "1px solid #d9d9d9",
      }}
    >
      <div>
        <time dateTime={`${lesson.date}T${lesson.time}`} style={{ fontWeight: 600 }}>
          {formatDate(lesson.date)}
        </time>
        <div style={{ color: "#555" }}>{lesson.time}</div>
      </div>
      <div>
        <h2 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 600 }}>{lesson.title}</h2>
        <p style={{ margin: "0.25rem 0 0", color: "#555" }}>{lesson.teacher}</p>
      </div>
    </li>
  );
}
