FROM oven/bun:1.4.2-slim
WORKDIR /srv/site
COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile && mkdir .review && chown bun:bun .review
COPY layout layout
COPY snippets snippets
COPY sections sections
COPY templates templates
COPY preview/server.ts preview/store.ts preview/*.liquid preview/
USER bun
CMD ["bun", "preview/server.ts"]
