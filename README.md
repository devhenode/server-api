# Static Site + Inventory API

Simple Node.js project that serves a static student page and exposes a lightweight inventory API without relying on external web frameworks.

## Getting Started

1. Install a recent Node.js runtime (v18+ recommended).
2. From the project root, install dependencies (none outside the standard library) and start the server:
   ```bash
   npm start
   ```
3. Open `http://localhost:3000/index.html` to view the student profile page.
4. Visit any other `.html` path (for example `http://localhost:3000/random.html`) to see the custom 404 page.

## Inventory API

All inventory endpoints live under `/api/items` and share a consistent JSON response shape:
```json
{
  "success": true,
  "data": {},
  "error": null
}
```
`success` flips to `false` and `error` is populated whenever something goes wrong.

| Method | Path              | Description                       |
|--------|-------------------|-----------------------------------|
| GET    | `/api/items`      | Fetch every stored item           |
| GET    | `/api/items/:id`  | Fetch a single item by id         |
| POST   | `/api/items`      | Create a new item                 |
| PUT    | `/api/items/:id`  | Update name, price, or size       |
| DELETE | `/api/items/:id`  | Remove an item permanently        |

### Item Shape

```json
{
  "id": "uuid",
  "name": "Example",
  "price": 2500,
  "size": "s|m|l"
}
```

### Example Requests

- **Create**
  ```bash
  curl -X POST http://localhost:3000/api/items \
       -H "Content-Type: application/json" \
       -d '{"name":"Sneakers","price":8200,"size":"m"}'
  ```
- **Update**
  ```bash
  curl -X PUT http://localhost:3000/api/items/<itemId> \
       -H "Content-Type: application/json" \
       -d '{"price":9000,"size":"l"}'
  ```
- **Delete**
  ```bash
  curl -X DELETE http://localhost:3000/api/items/<itemId>
  ```

## Data Persistence

Inventory data lives in `data/items.json`. The server reads and writes to that file using the filesystem, so data survives restarts without needing a database.
