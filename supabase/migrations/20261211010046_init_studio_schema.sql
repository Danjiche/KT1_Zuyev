-- 1. Таблицы
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) >= 3),
  teacher text not null check (char_length(trim(teacher)) >= 2),
  starts_at timestamptz not null,
  duration_minutes int not null default 90 check (duration_minutes > 0),
  capacity int not null default 6 check (capacity > 0),
  price int not null default 2500 check (price >= 0),
  description text not null default '',
  created_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  status text not null default 'Подтверждена' check (status in ('Подтверждена', 'Ожидает оплаты')),
  created_at timestamptz not null default now(),
  unique (user_id, class_id)
);

-- 2. Автоматическое создание профиля при регистрации пользователя
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    'student'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Функция проверки роли администратора без бесконечной рекурсии в RLS
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 4. Функция подсчёта свободных мест (обходит RLS на чужие записи, не раскрывая их)
create or replace function public.free_seats(p_class_id uuid)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select greatest(
    0,
    c.capacity - (
      select count(*)::int
      from public.bookings b
      where b.class_id = c.id
    )
  )
  from public.classes c
  where c.id = p_class_id;
$$;

-- 5. Серверный триггер проверки свободных мест (защищает и при прямом POST/PATCH в API)
create or replace function public.check_booking_capacity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_capacity int;
  v_taken int;
begin
  if tg_op = 'UPDATE' and new.class_id = old.class_id then
    return new;
  end if;

  select capacity
    into v_capacity
    from public.classes
   where id = new.class_id
     for update;

  if v_capacity is null then
    raise exception 'Выбранное занятие не найдено' using errcode = 'P0002';
  end if;

  select count(*)::int
    into v_taken
    from public.bookings
   where class_id = new.class_id;

  if v_taken >= v_capacity then
    raise exception 'На это занятие не осталось свободных мест' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

create trigger trg_check_booking_capacity
  before insert or update on public.bookings
  for each row execute function public.check_booking_capacity();

-- 6. Включение RLS на всех таблицах с данными
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.bookings enable row level security;

-- 7. Политики RLS
-- profiles: ученик читает только свой профиль, админ — все; менять таблицу через API нельзя
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

-- classes: читают все вошедшие, создают/меняют/удаляют только администраторы
create policy "classes_select_authenticated"
  on public.classes for select
  to authenticated
  using (true);

create policy "classes_insert_admin"
  on public.classes for insert
  to authenticated
  with check (public.is_admin());

create policy "classes_update_admin"
  on public.classes for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "classes_delete_admin"
  on public.classes for delete
  to authenticated
  using (public.is_admin());

-- bookings: ученик работает только со своими записями, админ видит все
create policy "bookings_select_own_or_admin"
  on public.bookings for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "bookings_insert_own"
  on public.bookings for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "bookings_update_own"
  on public.bookings for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "bookings_delete_own"
  on public.bookings for delete
  to authenticated
  using (user_id = auth.uid());

-- 8. Явные GRANT (обязательно для REST API Supabase)
revoke all on public.profiles from anon, authenticated;
revoke all on public.classes from anon, authenticated;
revoke all on public.bookings from anon, authenticated;

grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.classes to authenticated;
grant select, insert, update, delete on public.bookings to authenticated;

grant execute on function public.free_seats(uuid) to authenticated;
grant execute on function public.is_admin() to authenticated;

-- 9. Стартовые занятия (seed) для проверки расписания
insert into public.classes (title, teacher, starts_at, duration_minutes, capacity, price, description)
values
  ('Основы ручной лепки', 'Елена Соколова', now() + interval '1 day 11 hours', 120, 4, 2800, 'Создадим кружку или пиалу в технике пласта и жгута. Все материалы и два обжига включены.'),
  ('Гончарный круг: первый опыт', 'Дмитрий Волков', now() + interval '1 day 15 hours', 90, 2, 3200, 'Постановка рук, центровка глины и вытягивание первого цилиндра за кругом.'),
  ('Роспись ангобами и глазурью', 'Мария Ковалёва', now() + interval '2 days 18 hours', 120, 5, 2600, 'Декорирование обожжённых изделий цветными ангобами и прозрачной глазурью.'),
  ('Камерный мастер-класс (1 место)', 'Анна Морозова', now() + interval '3 days 14 hours', 120, 1, 3500, 'Индивидуальная работа за кругом с разбором сложных форм.');
