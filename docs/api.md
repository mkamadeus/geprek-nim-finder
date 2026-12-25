# API

All endpoints are served by the app itself, under `/api`. None require authentication.

## `POST /api/search`

```json
{
  "query": "budi",
  "page": 1,
  "chips": ["IF18"],
  "settings": { "yearLimit": 2016, "prioritizeNewerStudents": true }
}
```

| Field | Required | Meaning |
| --- | --- | --- |
| `query` | yes | Text to search for. Can be empty if `chips` is set |
| `page` | yes | Page number, starting at 1. Pages hold 10 results |
| `chips` | no | Major or faculty code plus year. A result must match every chip |
| `settings.yearLimit` | no | Earliest admission year to include. Default 2016 |
| `settings.useSBMYear` | no | Read years for SBM codes as 3 years after admission. Default `false` |
| `settings.prioritizeNewerStudents` | no | Rank newer students slightly higher. Default `true` |

Response:

```json
{
  "results": [
    {
      "name": "Budi Contoh",
      "tpbID": "16518999",
      "majorID": "13518999",
      "highlights": { "name": [[0, 4]], "tpbID": [], "majorID": [] }
    }
  ],
  "metadata": { "page": 1, "totalPages": 1, "totalResults": 1 }
}
```

`majorID` is `null` for students who have not entered a major. `highlights` lists the parts that match the query as `[start, end]` positions, with `end` exclusive. Identical requests are answered from memory for 5 minutes. [search.md](search.md) covers matching and ranking.

## Reference data

| Endpoint | Returns | Cached for |
| --- | --- | --- |
| `GET /api/faculty` | All faculties, keyed by ID | 1 minute |
| `GET /api/faculty/:id` | One faculty, or 404 | 1 minute |
| `GET /api/faculty/directory` | Faculty names with their majors, keyed by faculty ID | 1 minute |
| `GET /api/major` | All majors, keyed by ID | 1 week |
| `GET /api/major/:id` | One major, or 404 | 1 week |
| `GET /api/directory/codes` | Short codes mapped to IDs, such as `"IF": "135"` | 1 week |
| `GET /api/directory/ids` | IDs mapped to their faculty or major | 1 week |

A faculty looks like `{ "id": "165", "shortName": "STEI-R", "name": "..." }`. A major also has `faculty`, the ID of its faculty.

Requests made while the server is starting wait until its data has loaded. `/api/faculty/directory` returns `{}` if that part of the data is unavailable.
