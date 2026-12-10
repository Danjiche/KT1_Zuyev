export type Lesson = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD, локальная дата студии
  time: string; // HH:MM
  teacher: string;
};

function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

// Моковые данные. Даты считаются от сегодняшнего дня,
// чтобы список ближайших занятий не устаревал.
export function getMockLessons(): Lesson[] {
  return [
    { id: "1", title: "Рисунок для начинающих", date: addDays(-1), time: "18:00", teacher: "Анна Смирнова" },
    { id: "2", title: "Акварель: пейзаж", date: addDays(1), time: "11:00", teacher: "Ольга Крылова" },
    { id: "3", title: "Композиция", date: addDays(1), time: "18:30", teacher: "Игорь Ветров" },
    { id: "4", title: "Скетчинг в городе", date: addDays(3), time: "14:00", teacher: "Анна Смирнова" },
    { id: "5", title: "Масляная живопись", date: addDays(4), time: "17:00", teacher: "Ольга Крылова" },
    { id: "6", title: "Цвет и свет", date: addDays(6), time: "12:00", teacher: "Игорь Ветров" },
    { id: "7", title: "Портрет с натуры", date: addDays(8), time: "19:00", teacher: "Анна Смирнова" },
  ];
}

function startOf(lesson: Lesson): Date {
  const [y, m, d] = lesson.date.split("-").map(Number);
  const [hh, mm] = lesson.time.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm);
}

// Только будущие занятия, ближайшие сверху.
export function getUpcomingLessons(now: Date = new Date()): Lesson[] {
  return getMockLessons()
    .filter((l) => startOf(l) >= now)
    .sort((a, b) => startOf(a).getTime() - startOf(b).getTime());
}
