# AGENTS.md

Nuxt 4 app for searching ITB students by name, NIM, or major code. Setup and scripts are in [README.md](README.md).

## Checks

Run these before handing off a change; CI runs the same three:

```bash
pnpm lint        # lint:fix also formats; there is no Prettier or Biome
pnpm type-check
pnpm test
```

If `pnpm` isn't on the PATH, use `corepack pnpm`. For UI changes, also run the app and look at it: no tests cover components.

## Layout

The app uses the flat Nuxt 3 directory layout: `components/`, `pages/`, and the rest sit at the root, not under `app/`.

| Path | Holds |
| --- | --- |
| `search/data.ts`, `search/constants.ts` | Fetching and mapping of the upstream dataset |
| `search/engine.ts` | Query parsing, matching, and ranking |
| `search/service.ts`, `search/worker.ts` | Builds the engine and pages results, inside a Web Worker |
| `search/client.ts` | Starts the worker and sends it searches |
| `search/link.ts` | Turns a search into a share link and back |
| `components/ui/` | Copied shadcn-vue components |
| `stores/search.ts` | Query, filters, sort order, paging, and calls to the search client |
| `stores/settings.ts` | User settings, saved in `localStorage` |
| `composables/` | Faculty and major lookups, copy notifications |
| `types/*.d.ts` | Global types, so they need no import |

## Conventions

- Component files are kebab-case and auto-imported with their folder as a prefix: `components/home/search-bar.vue` is `<HomeSearchBar>`.
- `components/ui/` holds copied shadcn-vue code and keeps its PascalCase file names: `components/ui/button/Button.vue` is `<UiButton>`. To add one, copy it from the `new-york-v4` registry (`https://www.shadcn-vue.com/r/styles/new-york-v4/<name>.json`) and swap Lucide icons for Carbon (`i-carbon-*`). Don't use the shadcn-vue CLI.
- Native elements are styled with UnoCSS attributes (`flex="~ col"`, `text="sm muted-foreground"`). `Ui*` components take `class` only, so that it is merged with their own classes. Follow that rather than adding CSS files.
- Theme colours are tokens (`primary`, `muted-foreground`, `border`, ...) defined for light and dark in `unocss.config.ts`.
- UI text is Indonesian.
- Use Conventional Commits.

## Domain

- A NIM is 8 digits: a 3-digit faculty or major code, a 2-digit admission year, and a 3-digit sequence number. `13518035` is major 135 (IF), 2018, number 035.
- Students have a `tpbID` from their first year, starting with a faculty code, and a `majorID` once they enter a major. `majorID` can be null.
- To add a year, add its file to `STUDENT_JSON_LIST` in `search/constants.ts`. The year filter follows from it. Once a year in `YEARS_WITHOUT_MAJORS` gets majors, remove it there.
- STEI split into STEI-R (165) and STEI-K (196). Students admitted up to 2021 without a major count in both, see `FACULTY_SPLITS`.
- The dataset contains real names. Don't copy rows into tests, docs, or logs; make up examples.

## Watch out for

- The site is static: there is no server code. Pages are prerendered, so anything random or browser-only has to wait for `onMounted`.
- Student data is downloaded by the browser. Faculties and majors are downloaded during `pnpm build`, which fails if they are missing.
- Files in `search/` only use relative imports, because the worker bundle can't use Nuxt aliases or auto-imports. Import from `search/` explicitly, as it isn't auto-imported.
- Copy reactive values before passing them to `searchStudents`: `postMessage` can't clone them.
- Ranking depends on the gaps between the score constants in `search/engine.ts`. Read [docs/search.md](docs/search.md) before changing them.
- i18n is switched off. `locales/`, the i18n packages, and the commented-out config in `nuxt.config.ts` and `pages/settings.vue` are kept on purpose.
- TypeScript stays on 6.x until `typescript-eslint` supports 7.
- Dependency build scripts are blocked unless listed under `allowBuilds` in `pnpm-workspace.yaml`.
