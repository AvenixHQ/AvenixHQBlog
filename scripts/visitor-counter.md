# Free active visitor counter

A visible tab sends a random browser ID once a minute. Tabs on the same origin share the ID via local storage. After two minutes of inactivity the next visit replaces it. The counter ignores expired entries on each update. Counts are approximate and reset when the server or Worker object restarts. No Umami key is needed.

## Single Next.js server

Leave NEXT_PUBLIC_VISITOR_URL empty. The built-in /api/visitors endpoint counts in memory per process. Use the shared Worker for serverless or multiple instances.

## GitHub Pages or serverless

Use a Cloudflare Workers Free account. From the project root run:

    npx wrangler login
    npx wrangler deploy --config scripts/wrangler.toml

Set NEXT_PUBLIC_VISITOR_URL to the printed HTTPS Worker URL in GitHub Actions repository variables or your hosting build environment. Rebuild the site. The Worker accepts browser requests from https://avenixhq.in and https://www.avenixhq.in only. The GitHub Pages workflow disables polling until configured.

Free quotas apply. The counter hides on request failures. Verify by opening the site in a regular and private browser window, then close one and wait two to three minutes for the count to decrease.
