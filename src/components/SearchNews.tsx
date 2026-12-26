'use client';

import { useEffect, useState } from 'react';
import { searchNews, type NewsArticle } from '@/services/newsapi';
import NewsCard from './NewsCard';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import SearchBar from './SearchBar';
import { Flame } from 'lucide-react';

interface SearchNewsProps {
  defaultQuery?: string;
}

const TRENDING_SEARCHES = [
  'Inteligencia Artificial',
  'Criptomonedas',
  'Tecnología',
  'Clima',
  'Deportes',
  'Política',
  'Ciencia',
  'Economía',
];

export default function SearchNews({ defaultQuery = '' }: SearchNewsProps) {
  const [searchQuery, setSearchQuery] = useState(defaultQuery);
  const [searchAttempt, setSearchAttempt] = useState(0);
  const [results, setResults] = useState<{
    query: string;
    attempt: number;
    articles: NewsArticle[];
    error: string | null;
  }>(() => ({
    query: defaultQuery.trim(),
    attempt: -1,
    articles: [],
    error: null,
  }));
  const normalizedQuery = searchQuery.trim();

  useEffect(() => {
    if (!normalizedQuery) return;

    const controller = new AbortController();
    const attempt = searchAttempt;
    const fetchSearchResults = async () => {
      try {
        const articles = await searchNews(normalizedQuery, controller.signal);
        if (!controller.signal.aborted) {
          setResults({
            query: normalizedQuery,
            attempt,
            articles,
            error: null,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setResults({
            query: normalizedQuery,
            attempt,
            articles: [],
            error: 'No pudimos obtener las noticias en este momento. Inténtalo de nuevo más tarde.',
          });
          console.error(err);
        }
      }
    };

    fetchSearchResults();
    return () => controller.abort();
  }, [normalizedQuery, searchAttempt]);

  const currentResults =
    results.query === normalizedQuery && results.attempt === searchAttempt
      ? results
      : null;
  const articles = currentResults?.articles ?? [];
  const error = currentResults?.error ?? null;
  const isLoading = Boolean(normalizedQuery) && currentResults === null;

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setSearchAttempt((attempt) => attempt + 1);
  };

  const handleTrendingClick = (query: string) => {
    handleSearch(query);
  };

  return (
    <div className="space-y-6">
      {/* Search Card */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-sm font-bold text-gray-900">Busca Noticias</h2>
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />
      </div>

      {/* Trending Searches */}
      {!normalizedQuery && (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-900">
            <Flame size={16} className="text-orange-500" />
            Búsquedas Populares
          </h3>
          <div className="flex flex-wrap gap-2">
            {TRENDING_SEARCHES.map((search) => (
              <button
                key={search}
                onClick={() => handleTrendingClick(search)}
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50"
              >
                {search}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {normalizedQuery && (
        <>
          {error ? (
            <ErrorMessage
              title="Error en la búsqueda"
              message={error}
              onRetry={() => handleSearch(searchQuery)}
            />
          ) : isLoading ? (
            <LoadingSpinner />
          ) : articles.length > 0 ? (
            <>
              <div className="rounded-lg border border-gray-200 bg-blue-50 px-6 py-4">
                <p className="text-xs text-gray-600">
                  {articles.length} resultados encontrados para:
                </p>
                <p className="mt-1 text-sm font-bold text-gray-900">&quot;{normalizedQuery}&quot;</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {articles.map((article) => (
                  <NewsCard key={article.url} article={article} />
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-6 py-6 text-center">
              <p className="text-sm font-semibold text-gray-900">
                No se encontraron resultados para &quot;{normalizedQuery}&quot;
              </p>
              <p className="mt-1 text-xs text-gray-600">
                Intenta con otras palabras clave
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
