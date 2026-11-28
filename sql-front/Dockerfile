FROM oven/bun:1.4-slim

RUN bun add -g serve

WORKDIR /usr/src/app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY --from=themes . /usr/src/themes
COPY . .
ARG VITE_THEME
ARG VITE_EVENT_NAME
ARG VITE_EVENT_YEAR
ARG VITE_EVENT_DATE
ARG VITE_EVENT_VENUE
RUN bun run build

EXPOSE 3000

CMD [ "serve", "-s", "dist" ]
