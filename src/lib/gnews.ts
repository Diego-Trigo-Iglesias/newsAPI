// Cliente de GNews. Solo debe importarse desde el servidor: usa GNEWS_API_KEY.
import type { NewsArticle } from '@/services/newsapi';

const GNEWS_BASE_URL = 'https://gnews.io/api/v4';
// Máximo que admite el plan gratuito de GNews.
const MAX_ARTICLES = 10;
const TIMEOUT_MS = 10_000;
// La cuota de GNews es limitada: las respuestas iguales se reutilizan 10 minutos.
const REVALIDATE_SECONDS = 600;

export interface GNewsArticle {
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  image: string | null;
  publishedAt: string;
  source?: { name?: string | null; url?: string | null } | null;
}

export class MissingApiKeyError extends Error {
  constructor() {
    super('Falta la variable de entorno GNEWS_API_KEY');
    this.name = 'MissingApiKeyError';
  }
}

export function mapArticle(article: GNewsArticle): NewsArticle {
  return {
    source: { id: null, name: article.source?.name || 'Fuente desconocida' },
    author: null,
    title: article.title,
    description: article.description ?? null,
    url: article.url,
    urlToImage: article.image ?? null,
    publishedAt: article.publishedAt,
    content: article.content ?? null,
  };
}

async function request(endpoint: string, params: Record<string, string>): Promise<NewsArticle[]> {
  const apiKey = process.env.GNEWS_API_KEY;
  if (!apiKey) throw new MissingApiKeyError();

  const query = new URLSearchParams({ ...params, max: String(MAX_ARTICLES) });
  const response = await fetch(`${GNEWS_BASE_URL}/${endpoint}?${query}`, {
    // En cabecera, para que la clave no aparezca en URLs ni en logs.
    headers: { 'X-Api-Key': apiKey },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`GNews respondió ${response.status}`);

  const data: { articles?: GNewsArticle[] } = await response.json();
  return (data.articles ?? []).map(mapArticle);
}

export function getTopHeadlines(country: string): Promise<NewsArticle[]> {
  return request('top-headlines', { country: country.toLowerCase() });
}

export function searchNews(query: string): Promise<NewsArticle[]> {
  return request('search', { q: query, lang: 'es', sortby: 'publishedAt' });
}
