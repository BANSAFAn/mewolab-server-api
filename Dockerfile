FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY dist ./dist
COPY data ./data
COPY docker/server.mjs ./docker/server.mjs

ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1

CMD ["node", "docker/server.mjs"]
