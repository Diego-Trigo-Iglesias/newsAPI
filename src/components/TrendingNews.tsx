'use client';

import { useEffect, useState } from 'react';
import { getTopHeadlines, type NewsArticle } from '@/services/newsapi';
import NewsCard from './NewsCard';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';

const COUNTRIES = [
  { code: 'US', name: '🇺🇸 Estados Unidos' },
  { code: 'MX', name: '🇲🇽 México' },
  { code: 'ES', name: '🇪🇸 España' },
  { code: 'AR', name: '🇦🇷 Argentina' },
  { code: 'BR', name: '🇧🇷 Brasil' },
  { code: 'GB', name: '🇬🇧 Reino Unido' },
  { code: 'FR', name: '🇫🇷 Francia' },
  { code: 'DE', name: '🇩🇪 Alemania' },
];

export default function TrendingNews() {
  const [selectedCountry, setSelectedCountry] = useState('US');
  const [attempt, setAttempt] = useState(0);
  const [results, setResults] = useState<{
    country: string;
    attempt: number;
    articles: NewsArticle[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchTrendingNews = async () => {
      try {
        const articles = await getTopHeadlines(selectedCountry, controller.signal);
        if (!controller.signal.aborted) {
          setResults({ country: selectedCountry, attempt, articles, error: null });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setResults({
            country: selectedCountry,
            attempt,
            articles: [],
            error:
              'No pudimos cargar las noticias en este momento. Por favor, intenta de nuevo más tarde.',
          });
          console.error(err);
        }
      }
    };

    fetchTrendingNews();
    return () => controller.abort();
  }, [selectedCountry, attempt]);

  // Mientras los resultados no sean de la selección actual, se está cargando.
  const current =
    results?.country === selectedCountry && results.attempt === attempt ? results : null;

  return (
    <div className="space-y-6">
      {/* Country Selector */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-sm font-bold text-gray-900">Noticias por País</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
          {COUNTRIES.map((country) => (
            <button
              key={country.code}
              onClick={() => setSelectedCountry(country.code)}
              className={`rounded-md px-3 py-2 text-xs font-semibold transition-all ${
                selectedCountry === country.code
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'border border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
              }`}
            >
              {country.name}
            </button>
          ))}
        </div>
      </div>

      {/* News Grid */}
      {!current ? (
        <LoadingSpinner />
      ) : current.error ? (
        <ErrorMessage
          title="Error al cargar noticias"
          message={current.error}
          onRetry={() => setAttempt((value) => value + 1)}
        />
      ) : current.articles.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-gray-50 px-6 py-6 text-center text-sm text-gray-600">
          No hay noticias disponibles para este país.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {current.articles.map((article) => (
            <NewsCard key={article.url} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
