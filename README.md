# User Activity Timeline System (UATS)

A full-stack application that tracks and displays chronological user and system actions (document uploads, OCR status, approvals, etc.) with filtering and pagination.

## Technology Stack

- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Frontend:** React (Vite), React Router, Tailwind CSS, Axios
- **Database:** MongoDB
- **Auth:** JWT (Bearer token)

## Setup Instructions

### Prerequisites

- Node.js 18+
- MongoDB running locally (e.g. `mongodb://localhost:27017`) or a remote URI

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set MONGO_URI, JWT_SECRET, PORT (default 3000)
npm install
npm start
```

Server runs at `http://localhost:3000` (or the `PORT` in `.env`).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173` (Vite default). Set `VITE_API_URL=http://localhost:3000/api` in `.env` if your API is on a different host/port.

### First Run

1. Start MongoDB.
2. Start backend, then frontend.
3. Open the app → **Register** a user → **Login**.
4. Use **Documents** to upload (filename) and trigger activity; **Dashboard** shows the timeline.

## API Endpoints

Base URL: `http://localhost:3000/api` (or your backend URL).

### Auth (no token)

- `POST /users/register` — Body: `{ name, email, password }`
- `POST /users/login` — Body: `{ email, password }` → returns `token`

### Protected (send header: `Authorization: Bearer <token>`)

- `GET /documents` — List documents
- `POST /documents` — Body: `{ filename, fileType?, size? }` — Upload (creates activity + OCR simulation)
- `GET /documents/:id` — Get one document
- `PUT /documents/:id` — Update document (creates activity)
- `DELETE /documents/:id` — Soft-delete (creates activity)
- `PUT /documents/:id/approve` — Body: `{ status: "approved" | "rejected" }` (admin)
- `PUT /documents/:id/status` — Body: `{ status }` (admin)

### Activity timeline API

- **`GET /activities`** — Paginated list of activities (main timeline feed).

  **Query parameters:**

  | Param      | Type   | Description                    |
  |-----------|--------|--------------------------------|
  | `page`    | number | Page number (default: 1)      |
  | `limit`   | number | Page size (default: 15, max 100) |
  | `user`    | string | Filter by user name (partial)  |
  | `action`  | string | Filter by action type          |
  | `startDate` | string | From date (ISO or YYYY-MM-DD) |
  | `endDate` | string | To date (inclusive)          |
  | `search`  | string | Search in user, targetObject, actionLabel |

  **Example response:**

  ```json
  {
    "success": true,
    "data": {
      "activities": [
        {
          "_id": "...",
          "user": "John",
          "action": "DOCUMENT_UPLOAD",
          "actionLabel": "Uploaded document",
          "targetObject": "Invoice.pdf",
          "timestamp": "2026-03-10T10:07:00.000Z"
        }
      ],
      "pagination": {
        "total": 42,
        "page": 1,
        "limit": 15,
        "totalPages": 3,
        "hasNextPage": true,
        "hasPrevPage": false
      }
    }
  }
  ```

- `GET /activities/users` — Distinct list of user names (for filter dropdowns)
- `GET /activities/stats` — Aggregated stats (total, last 24h, by action, top users)
- `POST /activities` — Create activity (admin only). Body: `{ user, action, targetObject, metadata? }`
- `DELETE /activities/:id` — Delete one activity (admin only)

### Action types (for filtering / `action` param)

`DOCUMENT_UPLOAD`, `DOCUMENT_UPDATE`, `DOCUMENT_DELETE`, `OCR_PROCESSING`, `OCR_COMPLETED`, `APPROVAL_ACTION`, `CONTENT_UPDATE`, `STATUS_CHANGE`

## Features (per requirements)

- **Activity logging:** Background queue logs events (user, action, target object, high-precision timestamp) without blocking requests.
- **Timeline UI:** Reverse-chronological list; format: *10:05 AM — User: Action label TargetObject*
- **Filtering:** By user, by action type, by date range, and free-text search.
- **Pagination:** GET `/activities` is paginated; UI uses page controls.
- **Data:** Stored in MongoDB; indexes on `timestamp`, `user`, `action` for fast filtering.

## Project structure

```
backend/     — Express API, Mongoose models, ActivityLogger middleware
frontend/    — React app, timeline, filters, document upload/list
```

## Health check

- `GET /api/health` — Returns `{ status: "ok", message: "UATS backend running", timestamp }`
