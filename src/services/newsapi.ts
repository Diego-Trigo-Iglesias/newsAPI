// Cliente del navegador: habla con nuestra ruta /api/news, nunca con GNews.

export interface NewsArticle {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  content: string | null;
}

async function fetchArticles(
  params: Record<string, string>,
  signal?: AbortSignal
): Promise<NewsArticle[]> {
  const response = await fetch(`/api/news?${new URLSearchParams(params)}`, { signal });
  if (!response.ok) throw new Error(`/api/news respondió ${response.status}`);
  const data: { articles: NewsArticle[] } = await response.json();
  return data.articles;
}

export function getTopHeadlines(country: string, signal?: AbortSignal) {
  return fetchArticles({ country }, signal);
}

export function searchNews(query: string, signal?: AbortSignal) {
  return fetchArticles({ q: query }, signal);
}
