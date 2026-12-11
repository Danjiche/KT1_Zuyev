# Отчёт безопасности и проверки доступа (`docs/security.md`)

## 1. Проверка политик RLS и серверных ограничений в обход интерфейса

Все запросы выполнены напрямую к REST API Supabase (`https://pkmbvbjxvxmjvmorwxuv.supabase.co`) с ключом `publishable`. Персональные JWT-токены заменены на `<TOKEN_A>` и `<TOKEN_B>`.

### 1.1. Запрос к `bookings` без входа (роль `anon`)
- **Запрос:**
  ```bash
  curl -i "https://pkmbvbjxvxmjvmorwxuv.supabase.co/rest/v1/bookings?select=*" \
    -H "apikey: <SUPABASE_PUBLISHABLE_KEY>"
  ```
- **Ответ (401):**
  ```json
  {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT SELECT ON public.bookings TO anon;","message":"permission denied for table bookings"}
  ```
- **Вывод:** роли `anon` не выдан `GRANT` на таблицу `bookings`, доступ полностью закрыт.

### 1.2. Запрос Ученика А к записям Ученика Б (`SELECT`)
- **Запрос:**
  ```bash
  curl -i "https://pkmbvbjxvxmjvmorwxuv.supabase.co/rest/v1/bookings?user_id=eq.38dcb113-5483-4e8e-b711-d30edc7e1020&select=*" \
    -H "apikey: <SUPABASE_PUBLISHABLE_KEY>" \
    -H "Authorization: Bearer <TOKEN_A>"
  ```
- **Ответ (200):**
  ```json
  []
  ```
- **Вывод:** политика RLS `bookings_select_own_or_admin` отфильтровала чужие строки — возвращён пустой массив `[]`.

### 1.3. Попытка Ученика А изменить чужую запись (`PATCH`)
- **Запрос:**
  ```bash
  curl -i -X PATCH "https://pkmbvbjxvxmjvmorwxuv.supabase.co/rest/v1/bookings?id=eq.86165496-7ef6-443c-8c77-2e7fce4251b6" \
    -H "apikey: <SUPABASE_PUBLISHABLE_KEY>" \
    -H "Authorization: Bearer <TOKEN_A>" \
    -H "Prefer: return=representation" \
    -d '{"status": "Ожидает оплаты"}'
  ```
- **Ответ (200):**
  ```json
  []
  ```
- **Вывод:** политика RLS `bookings_update_own` не позволила изменить чужую строку, вернулся пустой массив `[]`.

### 1.4. Прямой `POST` записи на занятие без свободных мест (обход формы)
- **Запрос:**
  ```bash
  curl -i -X POST "https://pkmbvbjxvxmjvmorwxuv.supabase.co/rest/v1/bookings" \
    -H "apikey: <SUPABASE_PUBLISHABLE_KEY>" \
    -H "Authorization: Bearer <TOKEN_A>" \
    -H "Prefer: return=representation" \
    -d '{"user_id": "814c5462-28c8-408a-a483-80369e24c4e6", "class_id": "1ee67ddf-c832-409e-85b0-924d6a5b475f", "status": "Подтверждена"}'
  ```
- **Ответ (400):**
  ```json
  {"code":"P0001","details":null,"hint":null,"message":"На это занятие не осталось свободных мест"}
  ```
- **Вывод:** серверный триггер `trg_check_booking_capacity` (`SECURITY DEFINER`) заблокировал строку занятия и отклонил запись при отсутствии свободных мест.

### 1.5. Попытка Ученика А назначить себе `role = admin` в `profiles`
- **Запрос:**
  ```bash
  curl -i -X PATCH "https://pkmbvbjxvxmjvmorwxuv.supabase.co/rest/v1/profiles?id=eq.814c5462-28c8-408a-a483-80369e24c4e6" \
    -H "apikey: <SUPABASE_PUBLISHABLE_KEY>" \
    -H "Authorization: Bearer <TOKEN_A>" \
    -H "Prefer: return=representation" \
    -d '{"role": "admin"}'
  ```
- **Ответ (403):**
  ```json
  {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.profiles TO authenticated;","message":"permission denied for table profiles"}
  ```
- **Вывод:** у роли `authenticated` отозвано право `UPDATE` на таблицу `profiles`, повысить себе роль невозможно.

## 2. Аудит секретов и переменных окружения

- **Проверка `.gitignore`:** правила `.env*` и `!.env.example` присутствуют; локальные файлы окружения (`.env.local`) не отслеживаются Git.
- **Переменные с префиксом `NEXT_PUBLIC_`:** используются только `NEXT_PUBLIC_SUPABASE_URL` и публичный ключ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`). Ключи `sb_secret_...` и `service_role` отсутствуют во всём репозитории и истории коммитов.
- **Результат сканирования всей истории коммитов (`gitleaks git --redact` и `git log -p --all -S sb_secret_`):**
  - Утечек секретов не обнаружено (`leaks found: 0`).
  - Перевыпуск ключей не потребовался, так как секретные ключи ни разу не попадали в репозиторий.
