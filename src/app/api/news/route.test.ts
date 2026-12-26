import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const gnewsArticle = {
  title: 'Titular',
  description: 'Resumen',
  content: 'Texto',
  url: 'https://example.com/noticia',
  image: 'https://example.com/foto.jpg',
  publishedAt: '2026-01-01T00:00:00Z',
  source: { name: 'El Medio', url: 'https://example.com' },
};

const fetchMock = vi.fn();
const get = (query: string) => GET(new Request(`http://localhost/api/news${query}`));

beforeEach(() => {
  vi.stubEnv('GNEWS_API_KEY', 'clave-de-prueba');
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fetchMock.mockResolvedValue(Response.json({ articles: [gnewsArticle] }));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe('GET /api/news', () => {
  it('convierte source ({ name, url }) en un nombre de tipo texto', async () => {
    const response = await get('?country=ES');
    const { articles } = await response.json();

    expect(response.status).toBe(200);
    expect(articles[0].source).toEqual({ id: null, name: 'El Medio' });
    expect(articles[0].urlToImage).toBe(gnewsArticle.image);
  });

  it('envía la clave en la cabecera y nunca en la URL', async () => {
    await get('?q=clima');
    const [url, init] = fetchMock.mock.calls[0];

    expect(url).toContain('/search?');
    expect(url).toContain('sortby=publishedAt');
    expect(url).not.toContain('clave-de-prueba');
    expect(init.headers['X-Api-Key']).toBe('clave-de-prueba');
  });

  it('devuelve un error en lugar de noticias inventadas si GNews falla', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 403 }));
    const response = await get('?country=ES');

    expect(response.status).toBe(502);
    expect(await response.json()).not.toHaveProperty('articles');
  });

  it('responde 503 si falta la clave, sin llamar a GNews', async () => {
    vi.stubEnv('GNEWS_API_KEY', '');

    expect((await get('?country=ES')).status).toBe(503);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(['', '?country=ESP', `?q=${'a'.repeat(201)}`])('rechaza parámetros no válidos: %s', async (query) => {
    expect((await get(query)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
