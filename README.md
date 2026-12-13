# Глина · Студия

Веб-приложение для записи на мастер-классы гончарной студии, управления расписанием и ИИ-подбора занятий.

- **Продакшен-деплой:** https://vercel.app
- **Стек:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (Auth, PostgreSQL, RLS, RPC), OpenRouter API, Vitest, Playwright.

## Основные возможности

- **Аутентификация и роли (`student` / `admin`):** регистрация учеников, вход по email и паролю, разграничение прав доступа на уровне интерфейса и политик безопасности PostgreSQL (RLS).
- **Живое расписание (`/`):** просмотр предстоящих занятий с актуальным подсчётом свободных мест через RPC-функцию `free_seats`.
- **ИИ-помощник по выбору занятия (`POST /api/recommend`):** подбор подходящего мастер-класса из актуального расписания с учётом свободных мест через OpenRouter.
- **Карточка занятия (`/lessons/[id]`):** подробная информация о мастер-классе, запись на занятие с блокировкой кнопки при отсутствии мест и защитой от переполнения на уровне триггера БД.
- **Мои записи (`/bookings`):** просмотр активных бронирований ученика и отмена записи с автоматическим возвратом свободного места.

## Подъём проекта с нуля (своя база Supabase)

### 1. Требования
- Node.js 24+
- Git
- Аккаунт в Supabase и бесплатный API-ключ OpenRouter

### 2. Клонирование и установка зависимостей
```bash
git clone https://github.com
cd KT1_Zuyev
npm install
```

### 3. Создание проекта Supabase и применение миграций
1. Создайте новый проект в панели **Supabase Dashboard** (дождитесь инициализации БД).
2. Откройте **Project Settings → API** и скопируйте `Project URL` и `anon public` (`publishable`) ключ.
3. Откройте **SQL Editor** в Supabase и последовательно выполните все миграции из папки `supabase/migrations/` (в порядке номеров файлов), а затем выполните `supabase/seed.sql` для заполнения расписания тестовыми мастер-классами.
   *(Альтернативно через Supabase CLI: `npx supabase link --project-ref <project-id>` и `npx supabase db push`.)*

### 4. Создание тестовых пользователей обеих ролей (`student` и `admin`)
1. В разделе **Authentication → Providers → Email** убедитесь, что вход по email вклюён (для быстрого теста без подтверждения почты можно отключить *Confirm email*).
2. Зарегистрируйте двух пользователей через интерфейс приложения (`/login?mode=signup`) или через **Authentication → Users → Add user**:
   - **Ученик (`student`):** создаётся автоматически при регистрации со значением `role = 'student'` в таблице `public.profiles`.
   - **Администратор (`admin`):** после регистрации пользователя выполните в **SQL Editor**:
     ```sql
     update public.profiles
     set role = 'admin'
     where id = '<uuid-пользователя-администратора>';
     ```

### 5. Настройка переменных окружения и запуск
Создайте файл `.env.local` в корне проекта (по образцу `.env.example`):
```env
NEXT_PUBLIC_SUPABASE_URL=https://<ваш-проект>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<ваш-publishable-key>
OPENROUTER_API_KEY=<ваш-ключ-openrouter>
TEST_STUDENT_EMAIL=<email-тестового-ученика>
TEST_STUDENT_PASSWORD=<пароль-тестового-ученика>
```

Запустите сервер разработки:
```bash
npm run dev
```
Приложение откроется по адресу `http://localhost:3000`.

## Проверки и тестирование

```bash
npm run typecheck                                    # Проверка типов TypeScript
npm test                                             # Unit-тесты (Vitest)
npm run build                                        # Продакшен-сборка Next.js
npx playwright install chromium
set -a && source .env.local && set +a && npm run test:e2e  # E2E-тесты (Playwright)
```

## Структура проекта

- `app/` — страницы App Router (`/`, `/login`, `/lessons/[id]`, `/bookings`), Server Actions (`app/actions.ts`) и API-маршруты (`/api/health`, `/api/recommend`).
- `components/` — UI-компоненты (`AppHeader.tsx`, `LessonCard.tsx`, `BookingButton.tsx`, `LessonRecommender.tsx`, `ui/button.tsx`).
- `lib/` — клиенты Supabase (`lib/supabase/client.ts`, `lib/supabase/server.ts`) и обработка ошибок БД (`lib/error-messages.ts`).
- `supabase/` — SQL-миграции схемы, триггеров, RPC-функций, RLS-политик и начальных данных (`seed.sql`).
- `tests/` — unit-тесты (`tests/unit/studio.test.ts`) и E2E-тесты (`tests/e2e/studio.spec.ts`).
- `docs/` — документация (`schema.md`, `security.md`, `acceptance.md`, `verification.md`, `bugs.md`, `llm-evals.md`).
