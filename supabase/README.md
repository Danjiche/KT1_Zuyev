# База подключается на паре 5

Миграции создавать в supabase/migrations, применять после чтения и одобрения. На паре 1 база не нужна. Схема, seed и RLS разрабатываются студентом под свою сущность, готовой предметной схемы в template нет.
## Экраны и состояния (КТ-2)

Все скриншоты лежат в папке `docs/screens/` в формате `<экран>-<состояние>-<ширина>.png` (для главного экрана во всех состояниях на `375`, `768` и `1440 px`, для остальных экранов — на `375 px` во всех состояниях и на `768`, `1440 px` в состоянии успеха).

| Экран | Состояние | Адрес (URL) | Скриншоты в `docs/screens/` |
| :--- | :--- | :--- | :--- |
| Расписание (главный) | Успех | `/` | `schedule-success-375.png`, `schedule-success-768.png`, `schedule-success-1440.png` |
| Расписание (главный) | Загрузка | `/?state=loading` | `schedule-loading-375.png`, `schedule-loading-768.png`, `schedule-loading-1440.png` |
| Расписание (главный) | Пусто | `/?state=empty` | `schedule-empty-375.png`, `schedule-empty-768.png`, `schedule-empty-1440.png` |
| Расписание (главный) | Ошибка | `/?state=error` | `schedule-error-375.png`, `schedule-error-768.png`, `schedule-error-1440.png` |
| Занятие | Успех | `/lessons/1` | `lesson-success-375.png`, `lesson-success-768.png`, `lesson-success-1440.png` |
| Занятие | Загрузка | `/lessons/1?state=loading` | `lesson-loading-375.png` |
| Занятие | Ошибка загрузки | `/lessons/1?state=error` | `lesson-error-375.png` |
| Занятие | Ошибка отправки формы | `/lessons/1?form=error` | `lesson-form-error-375.png` |
| Занятие | Успех отправки формы | `/lessons/1?form=success` | `lesson-form-success-375.png` |
| Занятие | Пусто *(нет по смыслу)* | — | Экран открывается для конкретного выбранного занятия; если `id` не найден, выводится состояние «Занятие не найдено» с кнопкой возврата в расписание. |
| Мои записи | Успех | `/bookings` | `bookings-success-375.png`, `bookings-success-768.png`, `bookings-success-1440.png` |
| Мои записи | Загрузка | `/bookings?state=loading` | `bookings-loading-375.png` |
| Мои записи | Пусто | `/bookings?state=empty` | `bookings-empty-375.png` |
| Мои записи | Ошибка | `/bookings?state=error` | `bookings-error-375.png` |
