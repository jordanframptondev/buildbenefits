// The site's one official address, with no slash at the end. Search engines and link previews use it.
// Without NEXT_PUBLIC_SITE_URL it is the project's main address on Vercel, which is the domain once one is connected.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || (host ? `https://${host}` : "http://localhost:3000"),
).origin;
