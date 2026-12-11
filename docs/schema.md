# Схема базы данных (`docs/schema.md`)

## Таблицы и связи

1. **`public.profiles`** — хранит профили пользователей студии и их роль доступа (`student` или `admin`).
   - `id` (`uuid`, PK, FK → `auth.users.id`, `ON DELETE CASCADE`) — идентификатор пользователя из Supabase Auth.
   - `full_name` (`text`, `NOT NULL`) — отображаемое имя ученика или администратора.
   - `role` (`text`, `NOT NULL`, `CHECK (role IN ('student', 'admin'))`, по умолчанию `'student'`) — роль пользователя в системе.
   - `created_at` (`timestamptz`, `NOT NULL`, по умолчанию `now()`) — дата и время создания профиля.

2. **`public.classes`** — хранит расписание занятий керамической студии, мастера, вместимость и стоимость.
   - `id` (`uuid`, PK, по умолчанию `gen_random_uuid()`) — уникальный идентификатор занятия.
   - `title` (`text`, `NOT NULL`) — название мастер-класса.
   - `teacher` (`text`, `NOT NULL`) — имя мастера, ведущего занятие.
   - `starts_at` (`timestamptz`, `NOT NULL`) — дата и время начала занятия с часовым поясом.
   - `duration_minutes` (`int`, `NOT NULL`, `CHECK (duration_minutes > 0)`) — длительность занятия в минутах.
   - `capacity` (`int`, `NOT NULL`, `CHECK (capacity > 0)`) — общее количество мест на занятии.
   - `price` (`int`, `NOT NULL`, `CHECK (price >= 0)`) — стоимость занятия в рублях.
   - `description` (`text`, `NOT NULL`) — описание программы мастер-класса.
   - `created_at` (`timestamptz`, `NOT NULL`, по умолчанию `now()`) — дата и время создания записи.

3. **`public.bookings`** — хранит записи учеников на конкретные занятия.
   - `id` (`uuid`, PK, по умолчанию `gen_random_uuid()`) — уникальный идентификатор бронирования.
   - `user_id` (`uuid`, `NOT NULL`, FK → `public.profiles.id`, `ON DELETE CASCADE`) — ссылка на записавшегося ученика.
   - `class_id` (`uuid`, `NOT NULL`, FK → `public.classes.id`, `ON DELETE CASCADE`) — ссылка на выбранное занятие.
   - `status` (`text`, `NOT NULL`, `CHECK (status IN ('Подтверждена', 'Ожидает оплаты'))`) — статус записи.
   - `created_at` (`timestamptz`, `NOT NULL`, по умолчанию `now()`) — дата и время оформления записи.
   - Ограничение уникальности: `UNIQUE (user_id, class_id)` — один ученик не может записаться дважды на одно и то же занятие.

## Функции и триггеры

- **`handle_new_user()`** (`SECURITY DEFINER`) — триггер `AFTER INSERT ON auth.users`, автоматически создающий строку в `public.profiles` с ролью `student`.
- **`is_admin()`** (`SECURITY DEFINER`) — проверяет, имеет ли текущий пользователь (`auth.uid()`) роль `admin` в `public.profiles` без рекурсивного вызова RLS.
- **`free_seats(p_class_id uuid)`** (`SECURITY DEFINER`) — возвращает количество оставшихся свободных мест на занятии (`capacity - count(bookings)`), не раскрывая ученику чужие записи.
- **`check_booking_capacity()`** (`SECURITY DEFINER`) — триггер `BEFORE INSERT OR UPDATE ON public.bookings`, блокирующий строку занятия (`FOR UPDATE`) и отклоняющий запись при отсутствии свободных мест.
