import Link from "next/link";
import { signInAction, signUpAction } from "@/app/actions";

interface LoginPageProps {
  searchParams: Promise<{ mode?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const isSignUp = params.mode === "signup";
  const errorMessage = params.error;

  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-8 text-ink">
      <div className="mx-auto w-full max-w-md rounded-card border border-line bg-surface p-6 shadow-card">
        <div className="mb-6 flex flex-col gap-1">
          <p className="text-caption font-medium text-secondary">
            Глина · Студия
          </p>
          <h1 className="text-title font-semibold text-ink">
            {isSignUp ? "Регистрация ученика" : "Вход в личный кабинет"}
          </h1>
          <p className="text-body text-secondary">
            {isSignUp
              ? "Создайте аккаунт, чтобы записываться на мастер-классы онлайн"
              : "Войдите под ролью ученика или администратора студии"}
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-control border border-danger bg-canvas p-4 text-body text-danger"
          >
            {errorMessage}
          </div>
        )}

        <form
          action={isSignUp ? signUpAction : signInAction}
          className="flex flex-col gap-4"
        >
          {isSignUp && (
            <div className="flex flex-col gap-1">
              <label htmlFor="fullName" className="text-caption font-medium text-ink">
                Ваше имя
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                placeholder="Например, Алексей Зуев"
                className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink"
              />
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-caption font-medium text-ink">
              Электронная почта
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="student@glina.ru"
              className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-caption font-medium text-ink">
              Пароль
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="Минимум 6 символов"
              className="rounded-control border border-line bg-surface px-4 py-2 text-body text-ink"
            />
          </div>

          <button
            type="submit"
            className="mt-2 rounded-control bg-primary px-4 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover"
          >
            {isSignUp ? "Создать аккаунт" : "Войти"}
          </button>
        </form>

        <div className="mt-6 border-t border-line pt-4 text-caption text-secondary">
          {isSignUp ? (
            <p>
              Уже есть аккаунт?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Войти
              </Link>
            </p>
          ) : (
            <p>
              Впервые в студии?{" "}
              <Link
                href="/login?mode=signup"
                className="font-medium text-primary hover:underline"
              >
                Зарегистрироваться как ученик
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
