export function humanizeDbError(rawMessage?: string | null): string {
  const msg = (rawMessage ?? "").toLowerCase();

  if (msg.includes("не осталось свободных мест") || msg.includes("p0001")) {
    return "К сожалению, все места на это занятие уже заняты. Выберите другое время в расписании.";
  }
  if (msg.includes("duplicate key") || msg.includes("unique")) {
    return "Вы уже записаны на это занятие. Посмотреть или перенести запись можно в разделе «Мои записи».";
  }
  if (msg.includes("permission denied") || msg.includes("row-level security") || msg.includes("42501")) {
    return "Недостаточно прав для выполнения этого действия. Войдите в аккаунт с нужной ролью.";
  }
  if (msg.includes("invalid login credentials")) {
    return "Неверный email или пароль. Проверьте данные и попробуйте войти снова.";
  }
  if (msg.includes("fetch failed") || msg.includes("network")) {
    return "Не удалось связаться с сервером базы данных. Проверьте интернет-соединение и повторите попытку.";
  }

  return "Произошла ошибка при обращении к базе данных. Попробуйте повторить действие через несколько секунд.";
}
