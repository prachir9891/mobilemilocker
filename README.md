# Mobile EMI Locker Platform

Repository structured into three independent deployable projects:

| Folder | Purpose | Vercel / Host Root Directory |
| --- | --- | --- |
| `mobilemilockerwebsite/mobilemilocker/` | Public Mobile EMI Locker marketing website (React + Vite + Tailwind) | `mobilemilockerwebsite/mobilemilocker` |
| `mobilemilockeradmin/` | Super Admin, Distributor, and Retailer portal (React + Vite + Tailwind) | `mobilemilockeradmin` |
| `backend/` | Express API server & MongoDB (`mobileemilockeradmin` / `mobileemilockerwebsite`) | `backend` |

## Run locally

1. Start the backend (`backend/.env` configured for MongoDB):
   ```sh
   cd backend
   npm install
   npm run dev
   ```
2. Start the website:
   ```sh
   cd mobilemilockerwebsite/mobilemilocker
   npm install
   npm run dev
   ```
3. Start the admin panel:
   ```sh
   cd mobilemilockeradmin
   npm install
   npm run dev
   ```
