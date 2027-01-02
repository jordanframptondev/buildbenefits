# Build Benefits

The "coming soon" page for Build Benefits, with a brand guide at `/brand`.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Task | How |
|---|---|
| Change any wording | Edit `src/content.ts` |
| Change colors or spacing | Edit the tokens at the top of `src/app/globals.css`. For a brand color, change `src/brand-colors.ts` to match, then run `npm run logos` |
| Rebuild the logo files and favicons | `npm run logos` (geometry lives in `scripts/build-logo.mjs`) |
| Run the tests | `npm test` (needs Google Chrome) |
| Check code style | `npm run lint` |

Before launch, set `NEXT_PUBLIC_SITE_URL` to the site's address (see `.env.example`), then build the site again. Search engines and link previews use it. Without it, the site uses its main address on Vercel.
