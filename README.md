# Geprek NIM Finder 🍗🔥

[![CI](https://github.com/mkamadeus/geprek-nim-finder/actions/workflows/ci.yml/badge.svg)](https://github.com/mkamadeus/geprek-nim-finder/actions/workflows/ci.yml)

Search ITB (Institut Teknologi Bandung) students by name, NIM, or faculty/major code and year. The interface is in Indonesian.

This is v3, a rewrite of the React + Vite v2 as a Nuxt 4 app. Search now runs on the server instead of in the browser.

## Getting started

You need Node.js 24.15+ (see `engines` in `package.json` for other supported versions) and pnpm. The pnpm version is pinned in `package.json`, so [Corepack](https://github.com/nodejs/corepack) can provide it:

```bash
corepack enable
git clone https://github.com/mkamadeus/geprek-nim-finder.git
cd geprek-nim-finder
pnpm install
pnpm dev
```

Open <http://localhost:3000>. There are no environment variables to set, but the server downloads its data from jsDelivr each time it starts, so it needs internet access.

## Searching

| Query | Finds |
| --- | --- |
| `muhamad` | Names like it, including spellings such as "Muhammad" |
| `13518035` or `13518` | NIMs containing those digits |
| `if18`, `if 18`, `if2018` | A major or faculty code plus admission year |
| `budi if18`, `budi 2018` | People matching both parts |

The filter button adds chips such as `IF18`, which narrow the results or work on their own. See [docs/search.md](docs/search.md) for matching, ranking, and known gaps.

## Scripts

| Command | Does |
| --- | --- |
| `pnpm dev` | Starts the dev server |
| `pnpm build` | Builds for production into `.output/` |
| `pnpm preview` | Serves the production build |
| `pnpm lint` / `pnpm lint:fix` | Runs ESLint, which also handles formatting |
| `pnpm type-check` | Type-checks the app and server |
| `pnpm test` / `pnpm test:watch` | Runs the Vitest tests |

`pnpm install` sets up a pre-commit hook that runs ESLint. CI runs lint, type-check, and tests on pull requests to `main`.

## Stack

- [Nuxt 4](https://nuxt.com) with Vue 3 and TypeScript
- [Pinia](https://pinia.vuejs.org) for state, [VueUse](https://vueuse.org) for utilities
- [UnoCSS](https://unocss.dev) for styling, [Reka UI](https://reka-ui.com) for dialogs and selects, [GSAP](https://gsap.com) for list animation
- [Fuse.js](https://www.fusejs.io) for fuzzy name matching

## Data

Student, faculty, and major data comes from [geprek-nim-data](https://github.com/mkamadeus/geprek-nim-data), pinned to a tag in `server/repository/constants.ts`. The app loads admission years 2013 to 2023 into memory; there is no database.

## Deployment

`pnpm build` produces a Node server, started with `node .output/server/index.mjs`. Static hosting won't work, because search needs the server. Build on the same OS and architecture you deploy to, since the output includes native `sharp` binaries.

## More documentation

- [docs/search.md](docs/search.md): how search works, and its known gaps
- [docs/api.md](docs/api.md): HTTP endpoints
- [docs/rfc/001-offline-search.md](docs/rfc/001-offline-search.md): the original v2 scoring design, kept for history
- [AGENTS.md](AGENTS.md): conventions for coding agents and contributors

## Contributors

[![Contributors](https://contrib.rocks/image?repo=mkamadeus/geprek-nim-finder)](https://github.com/mkamadeus/geprek-nim-finder/graphs/contributors)
