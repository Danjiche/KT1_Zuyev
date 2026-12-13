"use client";

import { useState } from "react";

interface LessonRecommenderProps {
  forcedState?: string;
}

export default function LessonRecommender({ forcedState }: LessonRecommenderProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(forcedState === "loading");
  const [error, setError] = useState<string | null>(
    forcedState === "error"
      ? "Не удалось связаться с сервисом ИИ-подбора. Попробуйте повторить запрос позже."
      : forcedState === "timeout"
        ? "Превышено время ожидания ответа от ИИ-помощника (таймаут). Попробуйте сократить запрос."
        : null,
  );
  const [recommendation, setRecommendation] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRecommendation(null);

    try {
      const response = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data?.error || "Ошибка при получении рекомендации.");
      } else {
        setRecommendation(data.recommendation);
      }
    } catch {
      setError("Сетевая ошибка при обращении к сервису подбора.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-8 rounded-card border border-line bg-surface p-6 shadow-card">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-title font-semibold text-ink">ИИ-помощник по выбору занятия</h2>
        <span className="rounded-pill bg-accent-soft px-3 py-1 text-caption font-medium text-accent">
          Подбор по расписанию
        </span>
      </div>
      <p className="mb-4 text-body text-secondary">
        Опишите свой опыт и пожелания — помощник подберёт подходящий мастер-класс из актуального
        расписания со свободными местами.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Например: хочу что-то спокойное после работы, раньше не лепил"
          className="flex-1 rounded-control border border-line bg-canvas px-4 py-2 text-body text-ink placeholder:text-secondary/70 focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-control bg-primary px-5 py-2 text-body font-medium text-on-primary transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Подбираем..." : "Подобрать занятие"}
        </button>
      </form>

      {loading && (
        <div className="mt-4 rounded-control border border-line bg-canvas p-4 text-body text-secondary">
          Анализируем расписание и свободные места, подбираем лучший вариант...
        </div>
      )}

      {error && (
        <div role="alert" className="mt-4 rounded-control border border-danger bg-canvas p-4 text-body text-danger">
          {error}
        </div>
      )}

      {recommendation && !loading && !error && (
        <div className="mt-4 rounded-control border border-line bg-canvas p-4 text-body text-ink">
          <p className="mb-1 text-caption font-semibold text-accent">Рекомендация студии:</p>
          <p className="whitespace-pre-line">{recommendation}</p>
        </div>
      )}
    </section>
  );
}
