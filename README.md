# RoomSync

**Better homes. Better company.**

RoomSync is a shared-living discovery application in staged development. The original
interactive prototype remains in `dist/` while the Next.js/Prisma application foundation
is established. See [IMPLEMENTATION.md](IMPLEMENTATION.md) for current stage status,
test results and integration boundaries.

## Run locally

```bash
npm install
cp .env.example .env
# Set Supabase development credentials in .env; never commit it.
npm run db:generate
npm run db:migrate:dev
npm run db:seed
npm run dev
```

Visit `http://localhost:3000`, then check `http://localhost:3000/api/health`.

The legacy static preview can still be viewed with:

```bash
python3 -m http.server 4173 --directory dist
```
