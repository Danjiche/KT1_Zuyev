import Link from "next/link";
import { signOutAction } from "@/app/actions";

interface AppHeaderProps {
  activePath: "/" | "/bookings";
  userName: string;
  role: "student" | "admin";
}

export default function AppHeader({ activePath, userName, role }: AppHeaderProps) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-6">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/" className="text-title font-semibold text-ink">
            Глина · Студия
          </Link>
          <span className="rounded-control bg-muted px-2 py-1 text-caption font-medium text-secondary">
            {role === "admin" ? "Роль: Администратор" : "Роль: Ученик"} · {userName}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label="Основная навигация" className="flex items-center gap-2">
            <Link
              href="/"
              className={`rounded-control px-4 py-2 text-body transition-colors ${
                activePath === "/"
                  ? "bg-muted font-medium text-ink"
                  : "text-secondary hover:text-ink"
              }`}
            >
              Расписание
            </Link>
            <Link
              href="/bookings"
              className={`rounded-control px-4 py-2 text-body transition-colors ${
                activePath === "/bookings"
                  ? "bg-muted font-medium text-ink"
                  : "text-secondary hover:text-ink"
              }`}
            >
              {role === "admin" ? "Все записи" : "Мои записи"}
            </Link>
          </nav>

          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-control border border-line bg-canvas px-4 py-2 text-caption font-medium text-ink transition-colors hover:bg-muted"
            >
              Выйти
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
