import Link from "next/link";

export interface LiveLesson {
  id: string;
  title: string;
  teacher: string;
  starts_at: string;
  duration_minutes: number;
  capacity: number;
  price: number;
  description: string;
  freeSeats: number;
}

interface LessonCardProps {
  lesson: LiveLesson;
}

export function formatLessonDateTime(iso: string): string {
  const date = new Date(iso);
  const datePart = date.toLocaleDateString("ru-RU", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });
  const timePart = date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart}, ${timePart}`;
}

export default function LessonCard({ lesson }: LessonCardProps) {
  return (
    <article className="flex flex-col justify-between gap-4 rounded-card border border-line bg-surface p-4 shadow-card md:flex-row md:items-center md:p-6">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-caption text-secondary">
          {formatLessonDateTime(lesson.starts_at)} · {lesson.duration_minutes} мин
        </p>
        <h2 className="truncate text-title font-semibold text-ink">
          {lesson.title}
        </h2>
        <p className="text-body text-secondary">
          Мастер: {lesson.teacher} · Свободно мест: {lesson.freeSeats} из {lesson.capacity}
        </p>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 md:justify-end">
        <span className="text-body font-semibold text-ink">
          {lesson.price} ₽
        </span>
        <Link
          href={`/lessons/${lesson.id}`}
          className="rounded-control border border-line bg-canvas px-4 py-2 text-body font-medium text-ink transition-colors hover:bg-muted"
        >
          Открыть
        </Link>
      </div>
    </article>
  );
}
