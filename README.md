# Worksheet 4: MongoDB Integration

## How to run
1. `npm install`
2. Copy `.env.example` to `.env` and put your real Atlas connection string in `MONGO_URI` (one line).
3. `npm start`
4. Open http://localhost:3443/test-db (should show `"connected": true`)

## Auth used by the API (from the middleware lesson)
- GET routes are public.
- POST and PUT need the header `Authorization: Bearer secret123`.
- DELETE needs that header plus `x-role: admin`.

## Pages
- `/` home, `/students/view` student table (from MongoDB), `/dashboard`
