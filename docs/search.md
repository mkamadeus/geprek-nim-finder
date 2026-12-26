# Search

Search runs in the browser, in a Web Worker so that it never blocks the page. `search/engine.ts` does the matching and ranking. `search/service.ts` downloads the data, builds the engine once, and adds paging. The page talks to the worker through `search/client.ts`.

The download starts when the home page opens. A search made before it finishes waits for it. If it fails, the search shows an error and the next one tries again.

## From keystroke to results

1. The search bar waits 200 ms after the last keystroke, then searches if the query has at least 2 characters or a filter is set. Enter searches at once.
2. Changing a filter or the sort order, or changing a setting that affects search, searches again at once.
3. The worker returns 10 results per page. "Geprek lagi!" loads the next page with the same query, filters, sort order, and settings.

## What a query means

| Part | Example | Matches |
| --- | --- | --- |
| Word | `budi` | Names, tolerating typos |
| Code and year | `if18`, `if 18`, `if2018`, `stei-r18` | Students of that major or faculty, admitted that year |
| Number | `13518` | NIMs containing the digits |
| Year next to a word | `budi 18`, `budi 2018` | Students admitted that year |

A student must match every part, in any order: `budi if18` finds people named Budi in IF 2018. The exception is several codes, where any one is enough, so `if18 el18` finds both majors.

## Filters

Filters combine with the query: a student must match the query, one of the chosen majors or faculties, and one of the chosen years. An empty filter matches everyone.

- **A faculty includes its majors,** in filters and in typed codes. What counts is the student's major, so EL students are in STEI-R and IF students in STEI-K, although their first-year NIMs both start with 165. Someone without a major belongs to the faculty in their NIM.
- **STEI students admitted up to 2021 without a major** count in both STEI-R and STEI-K, because their NIM can't tell them apart. From 2022 it does.
- **SBM years** in the filter, and next to a word in the query, follow the "Tahun Kelulusan SBM" setting, like the years shown in the results.

Students admitted before the year limit are left out unless a year is chosen or typed. The engine counts the matches that the limit hides, so the page can offer to show them. That lasts until the page is reloaded or the limit or the SBM setting is changed.

Case, accents, and punctuation are ignored. Only the first 8 distinct words and numbers count.

## Matching names

Each query word is compared with the distinct words that occur in names (about 36,000) rather than with full names (about 45,000). That is faster, and it makes word order irrelevant. Plain text comparison finds the first three kinds of match below. [Fuse.js](https://www.fusejs.io) then does the fuzzy matching.

| Match | Example for `budi` | Score |
| --- | --- | --- |
| Whole word | Budi | 1 |
| Start of a word | Budiman | 0.9 |
| Inside a word | Setiabudi | 0.8 |
| Fuzzy | Bodi | Up to 0.7, less for each typo |

Fuse alone is too generous with short names: it also matches `budi` to "Yudistira". A fuzzy match therefore has to start with the same letter and be about as long as the query word: within 1 character for words of up to 5 letters, and within 2 for longer ones. Only words within these limits are given to Fuse, which also keeps it fast on phones. Words of 1 to 3 letters only match the start of a word.

## Highlighting

Each result says which parts matched, and `components/highlighted-text.vue` marks them. A typed part is marked exactly, and a fuzzy match marks the whole word. Codes such as `if18` mark the start of the NIM. It only does so if the NIM starts with the code of the typed major or faculty. Filters and years mark nothing. The "Sorot hasil pencarian" setting turns the marks off.

## Ranking

This is the default order, "Relevansi". Results can also be sorted by name, by NIM (the major NIM if there is one), or by the year shown, newest or oldest first. Sorting changes the order but not what matches.

A student's score is the average over all words and numbers in the query. Numbers score 1 for a full NIM, 0.9 for its start, and 0.8 for any other part.

- **Earlier words count slightly more:** a match loses 0.01 for each word before it in the name, up to 0.03.
- **Newer students get at most 0.05 extra.** This is less than the gap between the kinds of match, so for a single word a better match always comes first.
- **Ties** go to the newer student, then to alphabetical order.

## Share links

"Bagikan" makes a link such as `/#q=budi&origin=135,132&year=18,19&sort=name&limit=2016&sbm=0`. It holds the query, filters, sort order, and the two settings that change results, so everyone who opens it sees the same students. Invalid values are ignored.

- **The search is in the hash,** which browsers don't send to the server, and it is removed from the address bar once read.
- **The recipient's settings aren't changed.** The ones in the link last until the page is reloaded or either setting is changed.

## Known gaps

- **Different first letters aren't treated as typos:** `kristian` doesn't find "Cristian".
- **2023 has no majors yet.** The dataset only has faculty NIMs for that year, so `if23` finds nothing but `stei-k23` works. If the filters ask for such a year and a major, the page offers to search the faculty instead (`YEARS_WITHOUT_MAJORS` in `search/constants.ts`).
- **Alternative faculty names** in the dataset, such as `STEI` for STEI-R, aren't recognised as codes.
