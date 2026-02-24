# RGV Pathways

Career development platform for the Rio Grande Valley.

## Requirements

- Node.js >= 22
- pnpm >= 9
- PostgreSQL 15+

## Setup

```bash
pnpm install
```

Create `.env` in project root:
```
DATABASE_URL="postgresql://<user>@localhost:5432/rgv_pathways"
```

## Database

```bash
pnpm db:migrate          # run migrations
pnpm seed                # seed with demo data
```

## Development

```bash
pnpm dev                 # Next.js frontend
pnpm server              # Express API on :3001
```

## iOS (Capacitor)

```bash
pnpm build
pnpm cap:add:ios
pnpm cap:sync
pnpm cap:open:ios
```

## Key Versions

| Dependency | Version |
|---|---|
| Next.js | 16+ |
| React | 19+ |
| Capacitor | 8+ |
| Prisma | 7+ |
| PostgreSQL | 15+ |
