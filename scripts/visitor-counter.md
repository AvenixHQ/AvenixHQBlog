# Deploy AvenixHQ to Cloudflare Workers

Connect AvenixHQ/AvenixHQBlog to Workers Builds and select the main branch. Use the repository root, Node 22.18 or newer, and the Yarn version pinned in package.json.

| Setting        | Value                         |
| -------------- | ----------------------------- |
| Worker name    | avenixhq-blog                 |
| Build command  | `yarn build:cloudflare`       |
| Deploy command | `npx wrangler@4.176.0 deploy` |

Leave NEXT_PUBLIC_VISITOR_URL and BASE_PATH unset. The build exports the site, RSS feeds and security headers to out. Wrangler publishes those assets and creates the SQLite-backed Presence Durable Object in the same deployment. No Umami API key or separate counter service is required.

Check the workers.dev URL before attaching avenixhq.in and www.avenixhq.in as custom domains in the Worker settings. Both production domains share the same count. Preview hosts use separate counts.

## Verification

Run `node --experimental-strip-types --test scripts/visitor-worker.test.mjs` to test the handler. After building, run `npx wrangler@4.176.0 deploy --dry-run` to check the bundle without uploading. Use `npx wrangler@4.176.0 dev` for local preview.

Open a post in a regular and a private browser window. The footer above the copyright should show two active visitors on an otherwise idle site. Close one and wait up to three minutes for the count to decrease.

Visible tabs send a random browser ID to /api/visitors once per minute. Tabs on the same origin share it via local storage. The next visit after two minutes of inactivity replaces the ID. The counter expires old entries on each update. Counts are approximate and reset if the object restarts. Free quotas apply. The counter hides on request failures.
