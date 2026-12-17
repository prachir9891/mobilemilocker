# Mobile EMI Locker Admin

React and Vite admin portal. It uses the shared Express and MongoDB backend in `../Backend`.

## Run locally

Use Node.js 22.19 or later:

```sh
npm install
npm run dev
```

Open `http://127.0.0.1:5173/admin/`.

Start the shared API in another terminal when developing both frontends:

```sh
cd ../Backend
npm install
npm run dev
```

The frontend forwards `/api` and `/uploads` requests to the API port configured in `../Backend/.env`. The backend supports MongoDB for persistent storage and an in-memory development mode whose data resets on restart. `SEED_DEFAULT_CMS=false` prevents importing default CMS content into an empty database.

If `../Backend` is unavailable, the frontend still starts and proxies those requests to `http://127.0.0.1:3019` by default. Set `ADMIN_API_TARGET` when starting Vite to use a different API URL, for example `ADMIN_API_TARGET=http://127.0.0.1:4000 npm run dev`. Login and other API-backed features require a compatible backend to be running.

To preview a frontend build, run `npm run build` followed by `npm start`, then open the same frontend URL.

## Layout

- `src/app`: route map in `WorkspaceRoutes.jsx`, workspace shell, and session state.
- `src/features`: feature modules (`account`, `admin`, `content`, `dashboard`, `distributors`, `operations`).
- `src/shared`: API helpers, local storage, CSV export, icons, and reusable UI components.
- `src/styles`: reference styles and Tailwind integration.
- `public/assets`: logo, illustrations, and location lookups.
- `../Backend`: shared Express and MongoDB API server.
