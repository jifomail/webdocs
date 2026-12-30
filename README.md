# Starlight Starter Kit: Basics

[![Built with Starlight](https://astro.badg.es/v2/built-with-starlight/tiny.svg)](https://starlight.astro.build)

```
npm create astro@latest -- --template starlight
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro + Starlight project, you'll see the following folders and files:

```
.
├── public/
├── src/
│   ├── assets/
│   ├── content/
│   │   └── docs/
│   └── content.config.ts
├── astro.config.mjs
├── package.json
└── tsconfig.json
```

Starlight looks for `.md` or `.mdx` files in the `src/content/docs/` directory. Each file is exposed as a route based on its file name.

Images can be added to `src/assets/` and embedded in Markdown with a relative link.

Static assets, like favicons, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Check out [Starlight’s docs](https://starlight.astro.build/), read [the Astro documentation](https://docs.astro.build), or jump into the [Astro Discord server](https://astro.build/chat).

## 💲 Pricing data

Plan names, prices and limits on the site come from the `plans` table in D1. `npm run pricing:sync` reads the active plans through the API worker and writes `src/data/plans.generated.json`. Do not edit that file by hand. The home page, pricing page and billing docs read it through `src/data/pricing.ts`.

```sh
cp .env.example .env      # set WORKER_URL and API_KEY
npm run pricing:sync      # update src/data/plans.generated.json
npm run pricing:check     # only check whether the file differs from D1
```

After a sync, commit `plans.generated.json` and deploy to publish the change.

- Never commit `.env` or the API key.
- A new plan appears with a default tagline. Add its own line to `taglines` in `src/data/pricing.ts`.
- The sync stops without writing if a plan has an unsupported `limits` key, or if plans differ in `currency`, `billingInterval` or `blockSize`.

### Automatic sync

`.github/workflows/sync-pricing.yml` runs the sync every hour. When the data has changed, it builds the site and commits `plans.generated.json` to `main`. A failed sync or build commits nothing.

- Add `WORKER_URL` and `API_KEY` under **Settings → Secrets and variables → Actions**.
- To publish a change right away, open **Actions → Sync pricing → Run workflow**.
- GitHub disables scheduled workflows in a public repository after 60 days without activity. Re-enable it from the Actions tab.
