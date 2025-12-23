# Static Site + Inventory API

Simple Node.js project that serves a static student page and exposes a lightweight inventory API without relying on external web frameworks.

## Getting Started

1. Install a recent Node.js runtime (v18+ recommended).
2. From the project root, start the server:
   ```bash
   npm start
   ```
3. Open `http://localhost:3000/` or `http://localhost:3000/index.html` to view the student profile page.
4. Visit any other path (for example `http://localhost:3000/random`) to see the custom 404 page.

## Inventory API

All inventory endpoints live under `/items` and share a consistent JSON response shape:
```json
{
  "success": true,
  "message": "Description of the result",
  "data": {}
}
```
`success` flips to `false` and `message` describes the error whenever something goes wrong.

| Method | Path          | Description                       |
|--------|---------------|-----------------------------------|
| GET    | `/items`      | Fetch every stored item           |
| GET    | `/items/:id`  | Fetch a single item by id         |
| POST   | `/items`      | Create a new item                 |
| PUT    | `/items/:id`  | Update name, price, or size       |
| DELETE | `/items/:id`  | Remove an item permanently        |

### Item Shape

```json
{
  "id": 1,
  "name": "Example Item",
  "price": "$25",
  "size": "small"
}
```

**Required fields for creating an item:**
- `name` - Item name
- `price` - Item price (e.g., "$25")
- `size` - Must be one of: `s`, `m`, `l`, `small`, `medium`, `large`

### Example Requests (cURL)

**Get all items:**
```bash
curl http://localhost:3000/items
```

**Get one item:**
```bash
curl http://localhost:3000/items/1
```

**Create item:**
```bash
curl -X POST http://localhost:3000/items \
     -H "Content-Type: application/json" \
     -d '{"name":"Sneakers","price":"$80","size":"medium"}'
```

**Update item:**
```bash
curl -X PUT http://localhost:3000/items/1 \
     -H "Content-Type: application/json" \
     -d '{"name":"Updated Item","price":"$90","size":"large"}'
```

**Delete item:**
```bash
curl -X DELETE http://localhost:3000/items/1
```

### PowerShell Examples (Windows)

```powershell
# Get all items
Invoke-RestMethod -Uri http://localhost:3000/items -Method GET

# Create item
Invoke-RestMethod -Uri http://localhost:3000/items -Method POST -ContentType "application/json" -Body '{"name":"New Item","price":"$50","size":"m"}'

# Update item
Invoke-RestMethod -Uri http://localhost:3000/items/1 -Method PUT -ContentType "application/json" -Body '{"name":"Updated","price":"$60","size":"l"}'

# Delete item
Invoke-RestMethod -Uri http://localhost:3000/items/1 -Method DELETE
```

## Data Persistence

Inventory data lives in `data/items.json`. The server reads and writes to that file using the filesystem, so data survives restarts without needing a database.

## Project Structure

```
server-api/
├── data/
│   └── items.json      # Inventory data storage
├── public/
│   ├── index.html      # Student profile page
│   └── 404.html        # Custom 404 error page
├── src/
│   └── server.js       # Main server file
├── package.json
└── README.md
```
