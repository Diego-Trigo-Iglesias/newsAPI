# NewsHub

Agregador de noticias hecho con Next.js y React: titulares por país y búsqueda por tema. Los datos vienen de la API de [GNews](https://gnews.io/docs).

- Titulares de 8 países: EE. UU., México, España, Argentina, Brasil, Reino Unido, Francia y Alemania.
- Búsqueda de noticias en español, ordenadas por fecha.
- La clave de GNews se queda en el servidor: el navegador solo habla con `/api/news`.

## Puesta en marcha

Necesitas Node.js 24 (ver `.nvmrc`) y una clave de GNews, que se obtiene al [registrarse](https://gnews.io/register).

```bash
git clone https://github.com/Diego-Trigo-Iglesias/newsAPI.git
cd newsAPI
npm ci
cp .env.example .env.local   # y rellena GNEWS_API_KEY
npm run dev                  # http://localhost:3000
```

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `GNEWS_API_KEY` | Sí | Clave de GNews. Solo servidor: no uses el prefijo `NEXT_PUBLIC_`. |

Sin la clave la aplicación arranca, pero muestra un error en lugar de noticias. En un hosting hay que definirla en su panel de variables de entorno.

## Docker

```bash
GNEWS_API_KEY=tu_clave docker compose up --build
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compila y sirve en producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Comprobación de tipos |
| `npm test` | Tests con Vitest |

## Estructura

```
src/
├── app/
│   ├── api/news/route.ts   # GET /api/news?country=ES  ·  /api/news?q=clima
│   └── page.tsx            # Página principal
├── components/             # Pestañas, buscador, tarjetas y estados
├── lib/gnews.ts            # Llamadas a GNews (solo servidor)
└── services/newsapi.ts     # Cliente del navegador para /api/news
```

El servidor pide 10 artículos por consulta (el máximo del plan gratuito de GNews) y guarda cada respuesta 10 minutos para no agotar la cuota.
