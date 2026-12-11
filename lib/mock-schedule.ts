export interface Lesson {
  id: string;
  title: string;
  teacher: string;
  startsAt: string;
  durationMinutes: number;
  spotsLeft: number;
  price: number;
  description: string;
}

export interface Booking {
  id: string;
  lessonId: string;
  lessonTitle: string;
  teacher: string;
  startsAt: string;
  status: "Подтверждена" | "Ожидает оплаты";
}

function addDays(base: Date, days: number, hours: number, minutes: number): string {
  const date = new Date(base);
  date.setDate(date.getDate() + days);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export function getMockLessons(now = new Date()): Lesson[] {
  return [
    {
      id: "0",
      title: "Рисунок для начинающих",
      teacher: "Анна Морозова",
      startsAt: addDays(now, -1, 18, 0),
      durationMinutes: 90,
      spotsLeft: 0,
      price: 2200,
      description: "Базовый вводный класс по пластике глины и работе с формой.",
    },
    {
      id: "1",
      title: "Основы ручной лепки",
      teacher: "Елена Соколова",
      startsAt: addDays(now, 1, 11, 0),
      durationMinutes: 120,
      spotsLeft: 4,
      price: 2800,
      description: "Создадим кружку или пиалу в технике пласта и жгута. Все материалы и два обжига включены.",
    },
    {
      id: "2",
      title: "Гончарный круг: первый опыт",
      teacher: "Дмитрий Волков",
      startsAt: addDays(now, 1, 15, 30),
      durationMinutes: 90,
      spotsLeft: 2,
      price: 3200,
      description: "Постановка рук, центровка глины и вытягивание первого цилиндра за кругом.",
    },
    {
      id: "3",
      title: "Роспись ангобами и глазурью",
      teacher: "Мария Ковалёва",
      startsAt: addDays(now, 2, 18, 0),
      durationMinutes: 120,
      spotsLeft: 5,
      price: 2600,
      description: "Декорирование обожжённых изделий цветными ангобами и прозрачной глазурью.",
    },
    {
      id: "4",
      title: "Тарелка в технике пласта",
      teacher: "Елена Соколова",
      startsAt: addDays(now, 3, 12, 0),
      durationMinutes: 120,
      spotsLeft: 3,
      price: 2700,
      description: "Формовка сервировочной тарелки с оттисками живых растений и фактурой.",
    },
    {
      id: "5",
      title: "Свободная мастерская",
      teacher: "Дмитрий Волков",
      startsAt: addDays(now, 4, 17, 0),
      durationMinutes: 150,
      spotsLeft: 6,
      price: 2500,
      description: "Самостоятельная работа над вашим проектом при поддержке мастера студии.",
    },
    {
      id: "6",
      title: "Чайная пара на круге",
      teacher: "Анна Морозова",
      startsAt: addDays(now, 5, 14, 0),
      durationMinutes: 120,
      spotsLeft: 1,
      price: 3500,
      description: "Выкрутим чашку и блюдце в едином стиле и оформим ручку.",
    },
  ];
}

export function getUpcomingLessons(now = new Date()): Lesson[] {
  return getMockLessons(now)
    .filter((lesson) => new Date(lesson.startsAt).getTime() > now.getTime())
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    );
}

export function getLessonById(id: string, now = new Date()): Lesson | undefined {
  return getMockLessons(now).find((lesson) => lesson.id === id);
}

export function getMockBookings(now = new Date()): Booking[] {
  const lessons = getUpcomingLessons(now);
  return [
    {
      id: "b-101",
      lessonId: lessons[0]?.id ?? "1",
      lessonTitle: lessons[0]?.title ?? "Основы ручной лепки",
      teacher: lessons[0]?.teacher ?? "Елена Соколова",
      startsAt: lessons[0]?.startsAt ?? addDays(now, 1, 11, 0),
      status: "Подтверждена",
    },
    {
      id: "b-102",
      lessonId: lessons[2]?.id ?? "3",
      lessonTitle: lessons[2]?.title ?? "Роспись ангобами и глазурью",
      teacher: lessons[2]?.teacher ?? "Мария Ковалёва",
      startsAt: lessons[2]?.startsAt ?? addDays(now, 2, 18, 0),
      status: "Ожидает оплаты",
    },
  ];
}
