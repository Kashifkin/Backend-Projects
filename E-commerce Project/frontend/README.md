# Shopwave frontend

Responsive React + Vite + Tailwind CSS storefront starter for your Django REST Framework API.

## Run it

1. Install Node.js (LTS) if it is not installed.
2. Extract this folder and open a terminal inside it.
3. Run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL Vite prints, usually `http://localhost:5173`.

## Django API

The frontend reads products from:

`http://127.0.0.1:8000/api/products/`

Optional: copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if your backend uses another URL.

Product image URLs may be absolute or relative. In development, Django should have `MEDIA_URL`, `MEDIA_ROOT`, and the media URL pattern configured. If browser requests fail due to CORS, configure `django-cors-headers` to allow `http://localhost:5173`.

## Included

- Responsive home and shop pages
- Product search, category filtering, and sorting
- Product details
- Persistent cart with quantity controls
- Checkout form UI (demo only; no payment is processed)
- Login/register UI (not connected to an auth endpoint yet)
- Product API integration with sample fallback products
- Loading, empty, and error states

## Connect authentication and orders later

This project intentionally does not invent login, registration, order, or payment API endpoints. Those forms are UI-only until the matching backend endpoints exist.
