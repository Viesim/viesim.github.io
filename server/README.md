# Save-code server

A Cloudflare Worker with one D1 table. It stores saves that the game has already encrypted, so nothing here can be read.
`worker.js` is the whole server and `wrangler.jsonc` its settings. `tests/cloud.test.js` tests it together with the game's screens.

**Put it online or update it** (Node and a free Cloudflare account needed), from this folder:

    npx wrangler login
    npx wrangler deploy

It is online at https://so-yeu-ly-lich.viesim.workers.dev, the address in `C.url` at the top of `game/ui-cloud.js`.
If a `CF_API_TOKEN` or `CLOUDFLARE_API_TOKEN` is set on the computer, wrangler uses it instead of the login: unset it first.
For another account, remove `database_id` from `wrangler.jsonc` and the first deploy creates a database. While `C.url` is empty the feature is off and no screen mentions it.

**Try it on this computer:** `node scripts/cloud-local.js`, serve the game, then `SY.ui.cloud.url = 'http://localhost:8787'` in the browser's console.

**Limits on the free plan:** one database holds 500 MB, about 10,000 saves. Saves nobody opens for a year are deleted daily.
When the database is full or the daily limit is used up, players see a sentence saying so and their local save is untouched.
