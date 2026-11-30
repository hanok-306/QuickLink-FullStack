# QuickLink — Full-Stack URL Shortener

A small, self-contained mini-project built with **React + Vite + TypeScript** on the frontend and **Node.js + Express + TypeScript** on the backend. Links and click counts persist in a JSON file.

## Features
- Create short URLs automatically or choose a custom alias.
- Redirect through `/api/r/:code` and count every successful click.
- View all saved links, original URLs, creation dates, and click counts.
- Search links and copy their short URLs.
- Delete links.
- Zod input validation and consistent JSON error responses.
- File-backed storage behind a `LinkStore` interface, so a database can replace it later.
- Responsive interface, keyboard-friendly native controls, and reduced-motion support.

## Requirements
- Node.js 20 or newer
- npm

## Run locally
Open PowerShell in `C:\Users\thang\Downloads\quicklink (3)` and enter the project directory:

```powershell
cd .\quicklink
npm install
npm run dev
```

If you are already in the `quicklink` project directory, run:

```bash
npm install
npm run dev
```

Open **http://localhost:5175**. The API runs at **http://localhost:4100**.

Check types:

```bash
npm run typecheck
```

Production build and start:

```bash
npm run build
npm start
```

The API stores data in `server/data/links.json` (created automatically when the first link is added). Set `PORT` to change the API port and `CLIENT_ORIGIN` to change the allowed browser origin. The frontend can use `VITE_API_URL` (for example `https://api.example.com/api`) at build time.

## API

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| GET | `/api/health` | Health check | 200 |
| GET | `/api/links` | List links | 200 |
| POST | `/api/links` | Create a link | 201 |
| GET | `/api/links/:code` | Get link details | 200 |
| GET | `/api/r/:code` | Count click and redirect | 302 |
| DELETE | `/api/links/:id` | Delete a link | 204 |

### Create example

```bash
curl -X POST http://localhost:4100/api/links \
  -H 'content-type: application/json' \
  -d '{"url":"https://example.com/articles/hello-world","customCode":"hello"}'
```

Example response:

```json
{
  "link": {
    "id": "generated-id",
    "code": "hello",
    "originalUrl": "https://example.com/articles/hello-world",
    "createdAt": "2026-01-01T10:00:00.000Z",
    "clicks": 0,
    "lastClickedAt": null
  }
}
```

Visit `http://localhost:4100/r/hello` (or the API alias `/api/r/hello`) to redirect and increment the click count.

## Error responses

Errors use this shape:

```json
{ "error": { "code": "CODE", "message": "Readable explanation", "details": [] } }
```

- `400 VALIDATION_ERROR`: invalid URL or custom alias.
- `400 INVALID_JSON`: malformed JSON request body.
- `404 LINK_NOT_FOUND`: unknown short code or link ID.
- `404 NOT_FOUND`: unknown API route.
- `409 CODE_TAKEN`: custom alias already exists.
- `500 INTERNAL_ERROR`: unexpected server error; internal details are logged server-side only.

## Project structure

```text
quicklink/
├── client/
│   └── src/
│       ├── api.ts       # Typed fetch client and error mapping
│       ├── App.tsx      # Main interface and UI state
│       ├── main.tsx
│       ├── style.css
│       └── types.ts
├── server/
│   └── src/
│       ├── errors.ts    # Application error type
│       ├── index.ts     # Express app and error middleware
│       ├── routes.ts    # HTTP endpoints
│       ├── service.ts   # Business rules
│       ├── store.ts     # JSON implementation of LinkStore
│       ├── types.ts
│       └── validation.ts
└── package.json
```

## Architecture notes and limitations
- Routes handle HTTP concerns; `LinkService` owns application rules; `LinkStore` abstracts persistence.
- To use SQLite/PostgreSQL/MongoDB, implement `LinkStore` with the same methods and inject it into `LinkService`.
- JSON-file storage is suitable for a classroom demo or a single local server. It is not designed for concurrent multi-instance production use.
- This demo has no user accounts or ownership protection: anyone who knows a link ID can delete it. Add authentication and authorization before public deployment.
- Click tracking records total clicks only; it does not collect visitor IP addresses or personal analytics.
