# belajar_vibe

Backend service built with **Bun**, **ElysiaJS**, **Drizzle ORM**, and **MySQL**.

## Getting Started

```bash
bun install
cp .env.example .env
bun dev
```

## Scripts

- `bun dev` — Start development server with hot reload
- `bun start` — Run in production mode
- `bun run typecheck` — Run TypeScript type-checking via Bun
- `bun run db:generate` — Generate Drizzle migrations
- `bun run db:migrate` — Apply Drizzle migrations
- `bun run db:push` — Push schema directly to MySQL
- `bun run db:studio` — Open Drizzle Studio
