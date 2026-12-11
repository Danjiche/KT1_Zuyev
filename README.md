# Глина · Студия

Веб-приложение для записи на мастер-классы гончарной студии и управления расписанием.

- **Продакшен-деплой:** https://kt-1-zuyev.vercel.app
- **Стек:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (Auth, PostgreSQL, RLS, RPC), Vitest, Playwright.

## Основные возможности

- **Аутентификация и роли (`student` / `admin`):** регистрация учеников, вход по email и паролю, разграничение прав доступа на уровне интерфейса и политик безопасности PostgreSQL (RLS).
- **Живое расписание (`/`):** просмотр предстоящих занятий с актуальным подсчётом свободных мест через RPC-функцию `free_seats`.
- **Карточка занятия (`/lessons/[id]`):** подробная информация о мастер-классе, запись на занятие с защитой от переполнения группы на уровне БД и управление занятием для администратора.
- **Мои записи (`/bookings`):** просмотр активных бронирований ученика и отмена записи с автоматическим возвратом свободного места.

## Локальный запуск

### 1. Требования
- Node.js 24+
- Git
- Аккаунт и проект в Supabase

### 2. Установка и настройка окружения
```bash
git clone https://https://github.com
cd KT1_Zuyev
npm install
```

Создайте файл `.env.local` в корне проекта и укажите ключи вашего проекта Supabase:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<ваш-проект>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<ваш-publishable-key>
```

Запустите сервер разработки:
```bash
npm run dev
```
Приложение будет доступно по адресу `http://localhost:3000`.

## Проверки и тестирование

```bash
npm run typecheck          # Проверка типов TypeScript
npm test                   # Unit-тесты (Vitest)
npm run build              # Продакшен-сборка Next.js
npx playwright install chromium
npm run test:e2e           # E2E-тесты (Playwright)
```

## Структура проекта

- `app/` — страницы App Router (`/`, `/login`, `/lessons/[id]`, `/bookings`), Server Actions (`app/actions.ts`) и маршрут `/api/health`.
- `components/` — UI-компоненты (`AppHeader.tsx`, `LessonCard.tsx`, `ui/button.tsx`).
- `lib/` — клиенты Supabase (`lib/supabase/client.ts`, `lib/supabase/server.ts`) и обработка ошибок БД (`lib/error-messages.ts`).
- `supabase/` — SQL-миграции схемы, триггеров, RPC-функций, RLS-политик и начальных данных (`seed.sql`).
- `tests/` — unit-тесты (`tests/unit/studio.test.ts`) и E2E-тесты (`tests/e2e/studio.spec.ts`).
- `docs/` — документация по архитектуре, безопасности и проверкам RLS.
