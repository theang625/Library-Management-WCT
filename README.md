# RUPP Library — Web & Cloud Technology Homework

A full-stack library management system built with **Laravel** (`library-api-wct`) for the REST API and **React + Vite + Tailwind CSS** (`library-frontend`) for the web interface.

---

## Project Structure

```text
wct-library/
├── library-api-wct/        # Laravel REST API backend
└── library-frontend/       # React + Vite + Tailwind CSS frontend
    └── src/
        ├── components/     # Navbar, Footer, AlertBanner, Pagination, DeleteConfirmModal
        │   └── books/      # BooksTable, BookDetailsModal
        ├── pages/          # BooksPage, BookFormPage, UsersPage, CategoriesPage, BorrowingsPage, AboutPage
        ├── services/       # Axios API client (api.js)
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

---

## Prerequisites

- **PHP** `^8.3` & **Composer**
- **Node.js** (v18+ recommended) & **npm**
- **Database**: SQLite (default in `.env.example`) or MySQL

---

## 1. Backend Setup (`library-api-wct`)

Open a terminal in the project root and run:

```bash
cd library-api-wct
composer install
```

Create your `.env` file and generate the application key:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

```bash
php artisan key:generate
```

Configure your database in `library-api-wct/.env`:
- **SQLite (default):** make sure `database/database.sqlite` exists (`New-Item database/database.sqlite` in PowerShell or `touch database/database.sqlite` on macOS/Linux).
- **MySQL:** update `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD`.

Run database migrations and start the Laravel server:

```bash
php artisan migrate
php artisan serve
```

The API will run at `http://localhost:8000` (endpoints under `http://localhost:8000/api`).

> **Note:** Make sure `library-api-wct` is running on port `8000`, as `library-frontend/src/services/api.js` is configured with `baseURL: 'http://localhost:8000/api'`.

---

## 2. Frontend Setup (`library-frontend`)

Open a second terminal in the project root and run:

```bash
cd library-frontend
npm install
npm run dev
```

Open the URL printed by Vite in your browser (typically `http://localhost:5173`).

### Available Frontend Scripts

```bash
npm run dev      # Start Vite development server
npm run build    # Production build into dist/
npm run lint     # Run oxlint checks
npm run preview  # Preview the production build locally
```

---

## API Endpoints

| Resource   | Base Endpoint     | Supported Operations                              |
| ---------- | ----------------- | ------------------------------------------------- |
| Books      | `/api/books`      | `GET`, `POST`, `GET /{id}`, `PUT /{id}`, `DELETE /{id}` |
| Categories | `/api/categories` | `GET`, `POST`, `GET /{id}`, `PUT /{id}`, `DELETE /{id}` |
| Members    | `/api/users`      | `GET`, `POST`, `GET /{id}`, `PUT /{id}`, `DELETE /{id}` |
| Borrowings | `/api/borrowings` | `GET`, `POST`, `PUT /{id}`, `DELETE /{id}`        |

---

## Implemented Features

- **Books (`/books`, `/books/new`, `/books/:id/edit`):**
  - Search by title, author, or ISBN and filter by category
  - Pagination (`10` items per page)
  - Dedicated Add / Edit Book page with inline Laravel `422` validation feedback
  - View Book Details modal and Delete Confirmation dialog
- **Members (`/members`):** Create, edit, list, and delete library members
- **Categories (`/categories`):** Create, edit, list, and delete book categories
- **Borrowings (`/borrowings`):** Record book borrowings, mark books as returned (automatically updating `available_copies`), and delete borrowing records
- **About (`/about`):** Course and application overview
