import http from "http"
import fs from "node:fs/promises"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

const itemsPath = path.join(__dirname, '../data/items.json');

// Helper function to read items from JSON file
async function getItems() {
    try {
        const data = await fs.readFile(itemsPath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error reading items:', err);
        return [];
    }
}

// Helper function to save items to JSON file
async function saveItems(items) {
    try {
        await fs.writeFile(itemsPath, JSON.stringify(items, null, 4), 'utf8');
        return true;
    } catch (err) {
        console.error('Error saving items:', err);
        return false;
    }
}

// Helper function to parse request body
function parseBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (error) {
                reject(new Error('Invalid JSON'));
            }
        });
        req.on('error', reject);
    });
}

// Helper function to send JSON response
function sendJSON(res, statusCode, data) {
    res.setHeader("Content-Type", "application/json");
    res.writeHead(statusCode);
    res.end(JSON.stringify(data));
}

// Helper function to serve HTML files
async function serveHTML(res, filePath, statusCode = 200) {
    try {
        const contents = await fs.readFile(filePath, 'utf8');
        res.setHeader("Content-Type", "text/html");
        res.writeHead(statusCode);
        res.end(contents);
    } catch (err) {
        console.error('Error reading file:', err);
        res.writeHead(500, {'Content-Type': 'text/plain'});
        res.end('Error loading page');
    }
}

const server = http.createServer(async (req, res) => {
    const { method, url } = req;

    // HTML Routes
    if (url === '/' || url === '/index.html') {
        const filePath = path.join(__dirname, '../public/index.html');
        await serveHTML(res, filePath);
        return;
    }

    // API Routes
    try {
        // GET all items
        if (method === 'GET' && url === '/items') {
            const items = await getItems();
            sendJSON(res, 200, {
                success: true,
                message: 'Items retrieved successfully',
                data: items
            });
        }
        // GET one item by ID
        else if (method === 'GET' && url.startsWith('/items/')) {
            const id = parseInt(url.split('/')[2]);
            const items = await getItems();
            const item = items.find(item => item.id === id);
            
            if (!item) {
                sendJSON(res, 404, {
                    success: false,
                    message: 'Item not found',
                    data: null
                });
            } else {
                sendJSON(res, 200, {
                    success: true,
                    message: 'Item retrieved successfully',
                    data: item
                });
            }
        }
        // CREATE item
        else if (method === 'POST' && url === '/items') {
            const body = await parseBody(req);
            
            // Validate required fields
            if (!body.name || !body.price || !body.size) {
                sendJSON(res, 400, {
                    success: false,
                    message: 'Missing required fields: name, price, size',
                    data: null
                });
                return;
            }
            
            // Validate size
            const validSizes = ['s', 'm', 'l', 'small', 'medium', 'large'];
            if (!validSizes.includes(body.size.toLowerCase())) {
                sendJSON(res, 400, {
                    success: false,
                    message: 'Size must be small(s), medium(m), or large(l)',
                    data: null
                });
                return;
            }
            
            const items = await getItems();
            const newItem = {
                id: items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1,
                name: body.name,
                price: body.price,
                size: body.size
            };
            
            items.push(newItem);
            const saved = await saveItems(items);
            
            if (saved) {
                sendJSON(res, 201, {
                    success: true,
                    message: 'Item created successfully',
                    data: newItem
                });
            } else {
                sendJSON(res, 500, {
                    success: false,
                    message: 'Failed to save item',
                    data: null
                });
            }
        }
        // UPDATE item
        else if (method === 'PUT' && url.startsWith('/items/')) {
            const id = parseInt(url.split('/')[2]);
            const items = await getItems();
            const index = items.findIndex(item => item.id === id);
            
            if (index === -1) {
                sendJSON(res, 404, {
                    success: false,
                    message: 'Item not found',
                    data: null
                });
                return;
            }
            
            const body = await parseBody(req);
            
            // Validate size if provided
            if (body.size) {
                const validSizes = ['s', 'm', 'l', 'small', 'medium', 'large'];
                if (!validSizes.includes(body.size.toLowerCase())) {
                    sendJSON(res, 400, {
                        success: false,
                        message: 'Size must be small(s), medium(m), or large(l)',
                        data: null
                    });
                    return;
                }
            }
            
            // Update item with provided fields
            items[index] = {
                id,
                name: body.name || items[index].name,
                price: body.price || items[index].price,
                size: body.size || items[index].size
            };
            
            const saved = await saveItems(items);
            
            if (saved) {
                sendJSON(res, 200, {
                    success: true,
                    message: 'Item updated successfully',
                    data: items[index]
                });
            } else {
                sendJSON(res, 500, {
                    success: false,
                    message: 'Failed to update item',
                    data: null
                });
            }
        }
        // DELETE item
        else if (method === 'DELETE' && url.startsWith('/items/')) {
            const id = parseInt(url.split('/')[2]);
            const items = await getItems();
            const index = items.findIndex(item => item.id === id);
            
            if (index === -1) {
                sendJSON(res, 404, {
                    success: false,
                    message: 'Item not found',
                    data: null
                });
                return;
            }
            
            const deletedItem = items[index];
            items.splice(index, 1);
            const saved = await saveItems(items);
            
            if (saved) {
                sendJSON(res, 200, {
                    success: true,
                    message: 'Item deleted successfully',
                    data: deletedItem
                });
            } else {
                sendJSON(res, 500, {
                    success: false,
                    message: 'Failed to delete item',
                    data: null
                });
            }
        }
        // 404 for unknown routes
        else {
            const notFoundPath = path.join(__dirname, '../public/404.html');
            await serveHTML(res, notFoundPath, 404);
        }
    } catch (error) {
        console.error('Server error:', error);
        sendJSON(res, 500, {
            success: false,
            message: error.message || 'Internal server error',
            data: null
        });
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});