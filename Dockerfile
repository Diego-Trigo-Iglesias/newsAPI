# Etapa de compilación
FROM node:26-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Etapa de producción
FROM node:26-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
# Next escribe su caché en .next, así que debe pertenecer al usuario sin privilegios.
COPY --from=builder --chown=node:node /app/.next ./.next

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1:3000 || exit 1

CMD ["npm", "start"]
