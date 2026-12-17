# Mobile EMI Locker website

React, Vite, and Tailwind CSS recreation of the public Mobile EMI Locker marketing site. Node.js 22.13 or later is required.

## Run locally

```sh
npm ci
npm run dev
```

To serve the production build, start the shared backend separately, then run:

```sh
npm run build
npm start
```

The production server defaults to http://127.0.0.1:4173. Set `HOST` and `PORT` to change its bind address. It forwards `/api` and `/uploads` to `http://127.0.0.1:3019` by default; set `API_TARGET` to the shared backend URL to change this.

## Project layout

| Path | Contents |
| --- | --- |
| `src/pages/` | Separate JSX entry files for every page |
| `src/components/layout/` | Shared header, footer, and responsive navigation |
| `src/components/sections/` | Reusable marketing sections and route-specific variations |
| `src/publicRoutes.js` | Public route definitions, metadata, and ordered reference stylesheets |
| `src/useInterface.js` | Navigation, drawers, card dialogs, FAQ behavior, and scroll effects |
| `src/styles/` | Tailwind utilities and application styles |
| `public/reference/` | Authorized reference imagery, fonts, and styles, organized by source |
| `server/` | Inquiry API, SQLite storage, and production static-file server |

## Inquiries

The contact drawer posts to the shared backend's `POST /api/inquiries`, where inquiries are available in the admin portal. Repeated submission attempts with the same request ID create a single record. Configure the backend with MongoDB for persistent storage; the included local in-memory configuration loses changes on restart. Existing records in the former `data/inquiries.sqlite` are not automatically imported.

## Reference scope

The project implements the 14 public reference pages and a working sitemap. The public Login and HR URLs returned 404 and no authenticated portal was supplied. Blog and case-study controls with placeholder destinations display the published summaries in dialogs. The reference Terms and Contact aliases resolve to their working pages. The callback entry opens the existing inquiry form.
