import { getTopHeadlines, MissingApiKeyError, searchNews } from '@/lib/gnews';

const MAX_QUERY_LENGTH = 200;

/** GET /api/news?country=ES  ·  GET /api/news?q=tecnología */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim();
  const country = searchParams.get('country')?.trim();

  if (query ? query.length > MAX_QUERY_LENGTH : !country || !/^[a-z]{2}$/i.test(country)) {
    return Response.json({ error: 'Parámetros no válidos' }, { status: 400 });
  }

  try {
    const articles = query ? await searchNews(query) : await getTopHeadlines(country!);
    return Response.json({ articles });
  } catch (error) {
    console.error('Error al consultar GNews:', error);
    if (error instanceof MissingApiKeyError) {
      return Response.json({ error: 'El servicio de noticias no está configurado' }, { status: 503 });
    }
    return Response.json({ error: 'No se pudieron obtener las noticias' }, { status: 502 });
  }
}
