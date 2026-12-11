import Link from "next/link";

interface AppHeaderProps {
  activePath: "/" | "/bookings";
}

export default function AppHeader({ activePath }: AppHeaderProps) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link href="/" className="text-title font-semibold text-ink">
          Глина · Студия
        </Link>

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
            Мои записи
          </Link>
        </nav>
      </div>
    </header>
  );
}
