# DEV_NOTES.md
**Developer Documentation for MERN Inventory Management System**

---

## 1. What the Project Does

This is a full-stack **Inventory Management System** built with the MERN stack (MongoDB, Express, React, Node.js). It allows users to manage product inventory with CRUD operations: **Add** new products with name, category, price, and stock quantity; **Update** stock levels for existing products; and **Delete** products from the system. The UI provides real-time visual feedback with color-coded stock status indicators (In Stock, Low Stock, Out of Stock) and displays an organized product grid with glassmorphism design aesthetics.

---

## 2. Tech Stack + Why Each Part Exists

| Technology | Purpose | Why It's Here |
|-----------|---------|---------------|
| **React 19.2** | Frontend UI & State Management | Handles component-based UI, local state for products array, form inputs, and triggers re-renders when data changes |
| **Vite 7.2** | Build Tool & Dev Server | Fast development server with hot module replacement (HMR) for React, serves frontend on `http://localhost:5173` |
| **Axios 1.13** | HTTP Client | Simplifies API calls from React to Express backend, handles request/response, better error handling than fetch |
| **Express 5.2** | REST API Layer | Defines HTTP routes (GET, POST, PUT, DELETE), handles requests, validates data, calls Mongoose models, sends JSON responses |
| **Node.js** | Backend Runtime | Runs the Express server, handles asynchronous I/O for database operations and HTTP requests |
| **MongoDB** | Database (NoSQL) | Stores product documents in JSON-like format, flexible schema, fast for read/write operations |
| **Mongoose 9.0** | ODM (Object Data Modeling) | Provides schema validation, type casting, and cleaner MongoDB queries. Enforces data integrity at the database layer |
| **CORS** | Middleware | Allows frontend (port 5173) to communicate with backend (port 5000) without browser security blocks |

### Validation Strategy
- **Frontend validation** (ProductForm.jsx): Immediate user feedback, prevents unnecessary API calls
- **Backend validation** (Mongoose schema + controllers): Final source of truth, prevents invalid data from entering database even if frontend is bypassed
- **Both layers validate**: This is intentional defense-in-depth—never trust client-side validation alone

---

## 3. Folder Structure Map

```
Structured-Enquiry/
│
├── backend/                    # Node.js + Express + MongoDB backend
│   ├── server.js              # Entry point: initializes Express, connects to MongoDB, starts server
│   ├── package.json           # Backend dependencies (express, mongoose, cors, nodemon)
│   │
│   ├── models/
│   │   └── Product.js         # Mongoose schema: defines Product structure & validation rules
│   │
│   ├── routes/
│   │   └── productRoutes.js   # Express routes: maps HTTP endpoints to controller functions
│   │
│   └── controllers/
│       └── productController.js  # Business logic: handles add/update/delete/get operations
│
├── frontend/                   # React + Vite frontend
│   ├── package.json           # Frontend dependencies (react, axios, vite)
│   ├── vite.config.js         # Vite configuration for dev server
│   ├── index.html             # HTML entry point (loads React app)
│   │
│   └── src/
│       ├── main.jsx           # React entry point: renders App component into DOM
│       ├── App.jsx            # Root component: manages products state, layout structure
│       ├── App.css            # Styles for App layout (header, footer, main container)
│       ├── index.css          # Global styles and CSS resets
│       │
│       └── components/
│           ├── ProductForm.jsx     # Form to add new products, handles input + API call
│           ├── ProductForm.css     # Styles for the form (gradients, input fields)
│           ├── ProductList.jsx     # Container that maps products array to ProductCard components
│           ├── ProductList.css     # Grid layout for product cards
│           ├── ProductCard.jsx     # Individual product display + Update/Delete buttons
│           └── ProductCard.css     # Card styling with color-coded stock status
│
├── README.md                   # User-facing setup guide
├── DEV_NOTES.md               # This file (developer deep-dive)
└── test-api.ps1               # PowerShell script for testing API endpoints with curl
```

### Key Responsibilities

**Backend:**
- `server.js`: Application bootstrap, middleware setup, error handling
- `Product.js`: Data model definition and schema validation
- `productRoutes.js`: URL routing (which endpoint calls which function)
- `productController.js`: Business logic implementation (CRUD operations)

**Frontend:**
- `App.jsx`: Top-level state management, passes data down to child components
- `ProductForm.jsx`: User input collection, form validation, POST request to backend
- `ProductList.jsx`: Receives products array, maps to multiple ProductCard instances
- `ProductCard.jsx`: Displays single product, handles update stock and delete actions

---

## 4. Backend Deep Explanation

### Entry Point: `server.js`

**What it initializes:**
1. **Express app** (`const app = express()`)
2. **MongoDB connection** via Mongoose
3. **Middleware stack** (CORS, JSON parser, URL encoding, request logger)
4. **Routes** (mounts product routes under `/api` prefix)
5. **Error handler** (global catch-all for server errors)
6. **HTTP server** (listens on port 5000)

**Bootstrap sequence:**
```javascript
// 1. Create Express app
const app = express();

// 2. Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/inventoryDB')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((error) => process.exit(1));  // Exit if DB fails

// 3. Apply middleware
app.use(cors());                     // Allow cross-origin requests
app.use(express.json());            // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded data

// 4. Mount routes
app.use('/api', productRoutes);     // All product routes prefixed with /api

// 5. Start server
app.listen(5000, () => console.log('🚀 Server running on http://localhost:5000'));
```

---

### Database Connection (`server.js` lines 9-20)

**Connection flow:**
1. Mongoose connects to `mongodb://127.0.0.1:27017/inventoryDB`
   - `127.0.0.1` (localhost) on default MongoDB port 27017
   - Database name: `inventoryDB` (created automatically if it doesn't exist)
2. If successful → logs success message
3. If fails → logs error and **exits process** (`process.exit(1)`) to prevent running without database

**Why this approach:**
- Uses localhost connection (no authentication by default)
- Fails fast: app won't start if MongoDB is down
- No retry logic (simple development setup)

---

### Model: `models/Product.js`

**Schema definition:**
```javascript
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true  // Removes leading/trailing whitespace
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0.01, 'Price must be greater than 0']  // Can't be zero or negative
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative'],
    validate: {
      validator: Number.isInteger,  // Must be whole number (no decimals)
      message: 'Quantity must be an integer'
    }
  }
}, {
  timestamps: true  // Adds createdAt and updatedAt fields automatically
});
```

**Validation rules enforced by Mongoose:**
- `name` & `category`: Must exist, cannot be empty strings
- `price`: Must be number ≥ 0.01 (no free items)
- `quantity`: Must be integer ≥ 0 (can be zero for "out of stock")
- `timestamps`: MongoDB automatically tracks when documents are created/modified

---

### Routes: `routes/productRoutes.js`

**All available endpoints:**

| Method | Endpoint | Controller Function | Purpose |
|--------|----------|-------------------|---------|
| GET | `/api/products` | `getAllProducts` | Fetch all products from database |
| POST | `/api/product/add` | `addProduct` | Create new product |
| PUT | `/api/product/update/:id` | `updateProductStock` | Update stock quantity for product with MongoDB `_id` |
| DELETE | `/api/product/delete/:id` | `deleteProduct` | Delete product by MongoDB `_id` |

**Route implementation:**
```javascript
const express = require('express');
const router = express.Router();
const { getAllProducts, addProduct, updateProductStock, deleteProduct } = require('../controllers/productController');

router.get('/products', getAllProducts);
router.post('/product/add', addProduct);
router.put('/product/update/:id', updateProductStock);
router.delete('/product/delete/:id', deleteProduct);

module.exports = router;
```

**Note:** `:id` is a route parameter (e.g., `/api/product/update/507f1f77bcf86cd799439011`) accessible via `req.params.id`

---

### Controllers: `controllers/productController.js`

#### 1. **getAllProducts** (GET /api/products)

**Logic:**
```javascript
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }); // Newest first
    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message
    });
  }
};
```
- Calls `Product.find()` to get all documents
- Sorts by `createdAt` in descending order (newest products appear first)
- Returns array in `data` field

#### 2. **addProduct** (POST /api/product/add)

**Logic:**
1. Extracts `{ name, category, price, quantity }` from `req.body`
2. **Server-side validation:**
   - Checks all fields exist
   - Validates `price > 0`
   - Validates `quantity >= 0`
   - Returns 400 Bad Request if validation fails
3. Calls `Product.create()` to insert document
4. Returns 201 Created with new product data

**Why validate here when Mongoose also validates?**
- Provides clearer, custom error messages
- Catches errors before hitting database (faster response)
- Mongoose validation is backup (catches edge cases)

#### 3. **updateProductStock** (PUT /api/product/update/:id)

**Logic:**
1. Extracts `id` from URL parameter (`req.params.id`)
2. Extracts `quantity` from request body
3. Validates `quantity >= 0`
4. Calls `Product.findByIdAndUpdate(id, { quantity }, { new: true })`
   - `new: true` returns updated document (not old version)
   - `runValidators: true` applies Mongoose schema validation
5. If product not found → 404 response
6. Returns updated product

**Why check `if (!product)`?**
- If ID doesn't exist in database, Mongoose returns `null`
- Prevents successful response when nothing was actually updated

#### 4. **deleteProduct** (DELETE /api/product/delete/:id)

**Logic:**
1. Extracts `id` from URL parameters
2. Calls `Product.findByIdAndDelete(id)` to remove document
3. If product not found → 404 response
4. Returns success message with deleted product data

**Why return deleted product data?**
- Allows frontend to show what was deleted (confirmation message)
- Can be used for "undo" functionality in future

---

### Response Format (Consistent Pattern)

**All responses follow this structure:**
```json
{
  "success": true/false,
  "message": "Descriptive message",
  "data": { ... }  // or array
}
```

**Example error response:**
```json
{
  "success": false,
  "message": "Quantity cannot be negative",
  "error": "Validation Error"
}
```

**Example success response:**
```json
{
  "success": true,
  "message": "Product added successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Laptop",
    "category": "Electronics",
    "price": 999.99,
    "quantity": 5,
    "createdAt": "2025-12-27T10:30:00.000Z",
    "updatedAt": "2025-12-27T10:30:00.000Z"
  }
}
```

---

## 5. Frontend Deep Explanation

### App Component (`App.jsx`)

**Responsibilities:**
1. **State management** - Holds `products` array (source of truth for all product data)
2. **Data fetching** - Calls `fetchProducts()` on component mount
3. **Layout structure** - Renders header, ProductForm, ProductList, footer
4. **State updates** - Provides callback functions to child components

**State and lifecycle:**
```javascript
function App() {
  const [products, setProducts] = useState([]);  // Array of product objects
  const [loading, setLoading] = useState(true);  // Spinner visibility
  const [error, setError] = useState('');        // Error messages

  // Fetch products when component first renders
  useEffect(() => {
    fetchProducts();
  }, []); // Empty dependency array = run once on mount

  const fetchProducts = async () => {
    const response = await axios.get('http://localhost:5000/api/products');
    if (response.data.success) {
      setProducts(response.data.data); // Update state with products array
    }
  };
}
```

**Callback functions:**
- `handleProductAdded()`: Refetches all products after new product added
- `handleProductUpdate()`: Refetches all products after stock updated
- `handleProductDelete(productId)`: Removes product from state array without refetching (performance optimization)

**Why different approaches for delete vs. add/update?**
- **Delete:** We already have the product ID, can filter it out immediately (instant UI update)
- **Add/Update:** We need fresh data from server (new timestamps, validation, etc.)

---

### ProductForm Component (`ProductForm.jsx`)

**Responsibilities:**
1. Manages form input state (name, category, price, quantity)
2. Frontend validation before API call
3. Sends POST request to `/api/product/add`
4. Displays success/error messages
5. Resets form after successful submission
6. Calls `onProductAdded()` callback to trigger parent refresh

**State management:**
```javascript
const [formData, setFormData] = useState({
  name: '',
  category: '',
  price: '',
  quantity: ''
}); // All strings initially (user input is text)

const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value  // Computed property name
  });
};
```

**Validation logic (runs before API call):**
```javascript
if (!formData.name || !formData.category || !formData.price || !formData.quantity) {
  setError('All fields are required');
  return;
}
if (parseFloat(formData.price) <= 0) {
  setError('Price must be greater than 0');
  return;
}
if (parseInt(formData.quantity) < 0) {
  setError('Quantity cannot be negative');
  return;
}
```

**API call:**
```javascript
const response = await axios.post('http://localhost:5000/api/product/add', {
  name: formData.name,
  category: formData.category,
  price: parseFloat(formData.price),    // Convert string to number
  quantity: parseInt(formData.quantity)  // Convert string to integer
});
```

**Why convert types here?**
- HTML inputs return strings (`"25"` not `25`)
- Backend expects numbers for price and quantity
- `parseFloat` for decimals (price), `parseInt` for whole numbers (quantity)

---

### ProductList Component (`ProductList.jsx`)

**Responsibilities:**
1. Receives `products` array from App
2. Handles loading and error states
3. Maps products to individual ProductCard components
4. Passes `onUpdate` and `onDelete` callbacks down

**Conditional rendering:**
```javascript
if (loading) return <Spinner />;
if (error) return <ErrorMessage />;
if (products.length === 0) return <EmptyState />;

// Normal state: render grid
return (
  <div className="product-grid">
    {products.map((product) => (
      <ProductCard
        key={product._id}
        product={product}
        onUpdate={onUpdate}
        onDelete={onDelete}
      />
    ))}
  </div>
);
```

**Why use `key={product._id}`?**
- React needs unique keys to track which items changed
- MongoDB `_id` is guaranteed unique
- Prevents unnecessary re-renders and maintains component state

---

### ProductCard Component (`ProductCard.jsx`)

**Responsibilities:**
1. Displays single product details
2. Shows stock status badge (color-coded)
3. Provides stock update input and button
4. Provides delete button with confirmation
5. Handles PUT and DELETE API calls

**Stock status logic:**
```javascript
const getStockStatus = () => {
  if (product.quantity === 0) return 'out-of-stock';
  if (product.quantity < 10) return 'low-stock';
  return 'in-stock';
};
```

**Update stock flow:**
```javascript
const handleUpdateStock = async () => {
  const response = await axios.put(
    `http://localhost:5000/api/product/update/${product._id}`,
    { quantity: parseInt(quantity) }
  );
  
  if (response.data.success) {
    onUpdate();  // Calls parent's refetch function
    alert('Stock updated successfully!');
  }
};
```

**Delete flow:**
```javascript
const handleDelete = async () => {
  const confirmDelete = window.confirm(
    `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
  );
  
  if (!confirmDelete) return;  // User clicked Cancel
  
  const response = await axios.delete(
    `http://localhost:5000/api/product/delete/${product._id}`
  );
  
  if (response.data.success) {
    onDelete(product._id);  // Calls parent to remove from state
    alert('Product deleted successfully!');
  }
};
```

**Why use `window.confirm`?**
- Simple, native browser confirmation dialog
- Blocks execution until user responds
- Prevents accidental deletions

---

### API Calls Summary

| Component | Endpoint | Method | Purpose | Updates State Via |
|-----------|----------|--------|---------|------------------|
| App.jsx | `/api/products` | GET | Fetch all products | `setProducts(response.data.data)` |
| ProductForm.jsx | `/api/product/add` | POST | Create new product | Calls `onProductAdded()` → App refetches |
| ProductCard.jsx | `/api/product/update/:id` | PUT | Update stock | Calls `onUpdate()` → App refetches |
| ProductCard.jsx | `/api/product/delete/:id` | DELETE | Delete product | Calls `onDelete(id)` → App filters state |

**Why some refetch and delete doesn't?**
- **Refetching:** Guarantees data accuracy, gets latest timestamps/validation from server
- **Direct state update:** Faster UI response, we already know the ID being deleted

---

## 6. End-to-End Workflow (Request → DB → Response → UI)

### Operation 1: Add Product

**User Journey:**
1. User fills form: Name="Keyboard", Category="Electronics", Price=49.99, Quantity=20
2. User clicks "Add Product"

**Frontend execution:**
```
ProductForm.jsx
├─ handleSubmit() triggered
├─ Validates all fields
├─ axios.post('http://localhost:5000/api/product/add', { name, category, price, quantity })
└─ Waits for response...
```

**Backend execution:**
```
server.js (receives POST /api/product/add)
├─ CORS middleware allows request
├─ express.json() parses body → req.body = { name: "Keyboard", ... }
├─ Routes to productController.addProduct()
│
productController.addProduct()
├─ Validates fields exist
├─ Validates price > 0, quantity >= 0
├─ Product.create({ name, category, price, quantity })
│   └─ Mongoose validates schema
│   └─ MongoDB inserts document into inventoryDB.products collection
├─ Returns 201 response with new product data
```

**Response format:**
```json
{
  "success": true,
  "message": "Product added successfully",
  "data": {
    "_id": "675f8a2c...",
    "name": "Keyboard",
    "category": "Electronics",
    "price": 49.99,
    "quantity": 20,
    "createdAt": "2025-12-27T17:36:00.000Z",
    "updatedAt": "2025-12-27T17:36:00.000Z"
  }
}
```

**Frontend response handling:**
```
ProductForm.jsx
├─ response.data.success === true
├─ setSuccess('Product added successfully!')
├─ setFormData({ name: '', category: '', price: '', quantity: '' }) // Reset form
├─ onProductAdded() // Calls App.handleProductAdded()
│
App.jsx
├─ handleProductAdded() triggered
├─ fetchProducts() called
│   └─ GET http://localhost:5000/api/products
│   └─ setProducts(newProductsArray) // Includes the new Keyboard
│
ProductList.jsx
└─ Re-renders with updated products array
    └─ New ProductCard for "Keyboard" appears in grid
```

**UI update:**
- Form resets to empty
- Success message appears
- Product grid shows new card with "Keyboard"
- Inventory count updates (e.g., "Inventory (5 products)")

---

### Operation 2: Update Stock

**User Journey:**
1. User finds "Keyboard" card
2. Changes stock input from 20 to 35
3. Clicks "Update"

**Frontend execution:**
```
ProductCard.jsx
├─ handleUpdateStock() triggered
├─ axios.put('http://localhost:5000/api/product/update/675f8a2c...', { quantity: 35 })
└─ Waits for response...
```

**Backend execution:**
```
server.js (receives PUT /api/product/update/675f8a2c...)
├─ Routes to productController.updateProductStock()
│
productController.updateProductStock()
├─ req.params.id = "675f8a2c..."
├─ req.body.quantity = 35
├─ Validates quantity >= 0
├─ Product.findByIdAndUpdate("675f8a2c...", { quantity: 35 }, { new: true, runValidators: true })
│   └─ MongoDB finds document by _id
│   └─ Updates quantity field to 35
│   └─ Updates updatedAt timestamp
│   └─ Returns updated document
├─ Returns 200 response with updated product
```

**Frontend response handling:**
```
ProductCard.jsx
├─ response.data.success === true
├─ alert('Stock updated successfully!')
├─ onUpdate() // Calls App.handleProductUpdate()
│
App.jsx
├─ handleProductUpdate() triggered
├─ fetchProducts() called
│   └─ GET http://localhost:5000/api/products
│   └─ setProducts(updatedProductsArray) // Keyboard now has quantity: 35
│
ProductList.jsx
└─ Re-renders all ProductCard components
    └─ Keyboard card shows "Current Stock: 35 units"
```

**UI update:**
- Alert popup confirms success
- Card shows updated stock: 35 units
- Stock status badge updates (if crossed threshold)
- Input field resets to new value (35)

---

### Operation 3: Delete Product

**User Journey:**
1. User clicks "Delete" on Keyboard card
2. Confirmation dialog appears: "Are you sure you want to delete Keyboard?"
3. User clicks OK

**Frontend execution:**
```
ProductCard.jsx
├─ handleDelete() triggered
├─ window.confirm() shows dialog → returns true
├─ axios.delete('http://localhost:5000/api/product/delete/675f8a2c...')
└─ Waits for response...
```

**Backend execution:**
```
server.js (receives DELETE /api/product/delete/675f8a2c...)
├─ Routes to productController.deleteProduct()
│
productController.deleteProduct()
├─ req.params.id = "675f8a2c..."
├─ Product.findByIdAndDelete("675f8a2c...")
│   └─ MongoDB finds document by _id
│   └─ Removes document from collection
│   └─ Returns deleted document
├─ Returns 200 response with deleted product data
```

**Frontend response handling:**
```
ProductCard.jsx
├─ response.data.success === true
├─ alert('Product deleted successfully!')
├─ onDelete("675f8a2c...") // Calls App.handleProductDelete()
│
App.jsx
├─ handleProductDelete("675f8a2c...") triggered
├─ setProducts(prevProducts => prevProducts.filter(p => p._id !== "675f8a2c..."))
│   └─ Creates new array WITHOUT the deleted product
│   └─ No API call needed (optimized)
│
ProductList.jsx
└─ Re-renders with filtered products array
    └─ Keyboard card disappears from grid
```

**UI update (optimized):**
- Alert confirms deletion
- Keyboard card immediately disappears
- Inventory count decreases (e.g., "Inventory (4 products)")
- No loading spinner (instant update)

**Why this is faster than refetching:**
- Skips GET request to server
- No waiting for MongoDB query
- No network latency
- We already know which product to remove (by ID)

---

## 7. Step-by-Step Run Guide (Windows)

### Prerequisites

**1. Install Node.js (includes npm)**
- Download: https://nodejs.org/ (LTS version recommended)
- Verify installation:
  ```powershell
  node --version  # Should show v18.x.x or higher
  npm --version   # Should show 9.x.x or higher
  ```

**2. Install MongoDB Community Server**
- Download: https://www.mongodb.com/try/download/community
- During installation, select "Install MongoDB as a Service"
- Default port: 27017

**3. Verify MongoDB is running**
  ```powershell
  # Check if MongoDB service is running
  Get-Service -Name MongoDB
  
  # Status should show "Running"
  ```

**4. Verify ports are free**
  ```powershell
  # Check if port 5000 is free (backend)
  netstat -ano | findstr :5000
  
  # Check if port 5173 is free (frontend)
  netstat -ano | findstr :5173
  
  # If ports are in use, stop those processes or change ports in code
  ```

---

### Backend Setup & Run

**1. Open PowerShell/Terminal**
  ```powershell
  # Navigate to backend folder
  cd d:\Structured-Enquiry\backend
  ```

**2. Install dependencies (first time only)**
  ```powershell
  npm install
  ```

**Expected output:**
  ```
  added 89 packages, and audited 90 packages in 5s
  
  found 0 vulnerabilities
  ```

**3. Run the backend server**
  ```powershell
  npm run dev
  ```

**Expected console output:**
  ```
  [nodemon] 3.1.11
  [nodemon] to restart at any time, enter `rs`
  [nodemon] watching path(s): *.*
  [nodemon] watching extensions: js,mjs,cjs,json
  [nodemon] starting `node server.js`
  ✅ Connected to MongoDB successfully
  📊 Database: inventoryDB
  🚀 Server is running on http://localhost:5000
  📡 API endpoints available at http://localhost:5000/api
  ```

**Success indicators:**
- ✅ "Connected to MongoDB successfully" (database connection worked)
- 🚀 "Server is running on http://localhost:5000" (Express server started)
- No error messages

**If MongoDB connection fails, you'll see:**
  ```
  ❌ MongoDB connection error: connect ECONNREFUSED 127.0.0.1:27017
  ```
  ➜ **Fix:** Start MongoDB service (see Common Issues section)

---

### Frontend Setup & Run

**1. Open NEW PowerShell/Terminal window (keep backend running)**
  ```powershell
  # Navigate to frontend folder
  cd d:\Structured-Enquiry\frontend
  ```

**2. Install dependencies (first time only)**
  ```powershell
  npm install
  ```

**Expected output:**
  ```
  added 215 packages, and audited 216 packages in 15s
  
  68 packages are looking for funding
    run `npm fund` for details
  
  found 0 vulnerabilities
  ```

**3. Run the frontend dev server**
  ```powershell
  npm run dev
  ```

**Expected console output:**
  ```
  VITE v7.2.4  ready in 523 ms
  
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
  ```

**Success indicators:**
- "ready in XXX ms" (Vite compiled successfully)
- "Local: http://localhost:5173/" (dev server started)

---

### Accessing the Application

**1. Open browser and go to:**
  ```
  http://localhost:5173
  ```

**2. You should see:**
- Header: "📦 Inventory Management System"
- Form: "Add New Product" with input fields
- Product grid (empty if no products exist)

**3. Test the application:**
- Add a product using the form
- Update stock on a product card
- Delete a product

---

### Quick API Testing (Without UI)

**1. Test GET all products (PowerShell):**
  ```powershell
  curl http://localhost:5000/api/products
  ```

**Expected response:**
  ```json
  {
    "success": true,
    "count": 0,
    "data": []
  }
  ```

**2. Test POST add product:**
  ```powershell
  $body = @{
    name = "Test Product"
    category = "Test Category"
    price = 99.99
    quantity = 10
  } | ConvertTo-Json

  Invoke-RestMethod -Uri "http://localhost:5000/api/product/add" -Method POST -Body $body -ContentType "application/json"
  ```

**3. Test health check endpoint:**
  ```powershell
  curl http://localhost:5000/
  ```

**Expected response:**
  ```json
  {
    "message": "Inventory Management API",
    "status": "Running",
    "endpoints": { ... }
  }
  ```

---

## 8. Common Issues & Fixes

### Issue 1: CORS Error (Frontend can't reach backend)

**Symptom in browser console:**
```
Access to XMLHttpRequest at 'http://localhost:5000/api/products' from origin 'http://localhost:5173' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present
```

**Why it happens:**
- Browser security prevents cross-origin requests
- Frontend (port 5173) and backend (port 5000) are different origins

**Fix:**
1. Check `backend/server.js` has CORS middleware:
   ```javascript
   const cors = require('cors');
   app.use(cors()); // Must be before routes
   ```

2. If already present, restart backend server:
   ```powershell
   # In backend terminal, press Ctrl+C, then:
   npm run dev
   ```

3. If issue persists, explicitly allow origin:
   ```javascript
   app.use(cors({
     origin: 'http://localhost:5173'
   }));
   ```

---

### Issue 2: MongoDB Connection Failure

**Symptom in backend console:**
```
❌ MongoDB connection error: connect ECONNREFUSED 127.0.0.1:27017
```

**Why it happens:**
- MongoDB service is not running
- MongoDB is listening on different port
- MongoDB not installed

**Fix:**

**Option A: Start MongoDB Service**
  ```powershell
  # Check service status
  Get-Service -Name MongoDB
  
  # Start service if stopped
  Start-Service -Name MongoDB
  
  # Verify it's running
  Get-Service -Name MongoDB
  ```

**Option B: Run MongoDB manually**
  ```powershell
  # If installed without service, run manually
  "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath "C:\data\db"
  ```

**Option C: Verify connection string**
- Check `backend/server.js` line 10:
  ```javascript
  const MONGODB_URI = 'mongodb://127.0.0.1:27017/inventoryDB';
  ```
- Use `127.0.0.1` instead of `localhost` (some systems resolve differently)

---

### Issue 3: Port Already in Use

**Symptom:**
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Why it happens:**
- Another process is using port 5000 or 5173
- Previous server instance didn't shut down properly

**Fix:**

**Option A: Kill process using the port**
  ```powershell
  # Find process using port 5000
  netstat -ano | findstr :5000
  # Output: TCP  0.0.0.0:5000  0.0.0.0:0  LISTENING  12345
  
  # Kill process by PID (12345 in this example)
  taskkill /PID 12345 /F
  ```

**Option B: Change port in code**
  ```javascript
  // backend/server.js
  const PORT = process.env.PORT || 5001; // Change 5000 to 5001
  
  // Update frontend API calls to use new port:
  // frontend/src/components/ProductForm.jsx (and ProductCard.jsx)
  axios.post('http://localhost:5001/api/product/add', ...)
  ```

---

### Issue 4: React Can't Reach Backend (Different Host/Port)

**Symptom:**
- Frontend loads, but API calls fail
- Console shows: `ERR_CONNECTION_REFUSED` or `Network Error`

**Why it happens:**
- Hardcoded API URLs don't match actual backend port
- Backend not running

**Fix:**

**1. Verify backend is running:**
  ```powershell
  curl http://localhost:5000/
  ```
  Should return JSON response. If not, start backend.

**2. Check all API URLs in frontend:**
  ```javascript
  // frontend/src/App.jsx
  axios.get('http://localhost:5000/api/products')
  
  // frontend/src/components/ProductForm.jsx
  axios.post('http://localhost:5000/api/product/add', ...)
  
  // frontend/src/components/ProductCard.jsx
  axios.put('http://localhost:5000/api/product/update/...')
  axios.delete('http://localhost:5000/api/product/delete/...')
  ```

**3. Create environment variable (better approach):**
  ```javascript
  // Create frontend/.env
  VITE_API_URL=http://localhost:5000/api
  
  // Use in code:
  axios.get(`${import.meta.env.VITE_API_URL}/products`)
  ```

---

### Issue 5: Validation Errors (400 Bad Request)

**Symptom:**
- Form submission fails with validation error
- Console shows: `"message": "Price must be greater than 0"`

**Why it happens:**
- Data doesn't meet validation rules
- Type conversion issue (sending string instead of number)

**Fix:**

**1. Check request payload in browser DevTools:**
  - Open Network tab
  - Submit form
  - Click request → Payload tab
  - Verify data types match backend expectations

**2. Ensure type conversion in frontend:**
  ```javascript
  // ProductForm.jsx
  price: parseFloat(formData.price),    // NOT formData.price (string)
  quantity: parseInt(formData.quantity)  // NOT formData.quantity (string)
  ```

**3. Check Mongoose schema rules:**
  ```javascript
  // backend/models/Product.js
  price: { min: [0.01, 'Price must be greater than 0'] }
  ```

---

### Issue 6: Empty Product List (No Data Displayed)

**Symptom:**
- Page loads, but shows "No products found"
- No errors in console

**Why it happens:**
- Database is empty (no products created yet)
- API call failed silently
- Response format mismatch

**Fix:**

**1. Check if database has products:**
  ```powershell
  # Open MongoDB shell
  mongosh
  
  # Use database
  use inventoryDB
  
  # Check products collection
  db.products.find()
  ```

**2. Add test product manually:**
  ```javascript
  db.products.insertOne({
    name: "Test Product",
    category: "Test",
    price: 99.99,
    quantity: 10,
    createdAt: new Date(),
    updatedAt: new Date()
  })
  ```

**3. Check browser DevTools Network tab:**
  - Verify GET request to `/api/products` succeeded (200 OK)
  - Check response data structure matches expected format

---

## 9. "If I Want to Modify It" Section

### How to Add a New Field to Products (e.g., "description")

**Step 1: Update Mongoose Schema**
```javascript
// backend/models/Product.js
const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0.01 },
  quantity: { type: Number, required: true, min: 0 },
  
  // NEW FIELD
  description: {
    type: String,
    required: false,        // Optional field
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  }
});
```

**Step 2: Update Backend Controller (if validation needed)**
```javascript
// backend/controllers/productController.js - addProduct function
const { name, category, price, quantity, description } = req.body;

const product = await Product.create({
  name,
  category,
  price,
  quantity,
  description  // Include new field
});
```

**Step 3: Update Frontend Form**
```javascript
// frontend/src/components/ProductForm.jsx

// Add to initial state
const [formData, setFormData] = useState({
  name: '',
  category: '',
  price: '',
  quantity: '',
  description: ''  // NEW
});

// Add to JSX (after quantity field)
<div className="form-group">
  <label htmlFor="description">Description (Optional)</label>
  <textarea
    id="description"
    name="description"
    value={formData.description}
    onChange={handleChange}
    placeholder="Enter product description"
    rows="3"
  />
</div>

// Update API call
const response = await axios.post('http://localhost:5000/api/product/add', {
  name: formData.name,
  category: formData.category,
  price: parseFloat(formData.price),
  quantity: parseInt(formData.quantity),
  description: formData.description  // NEW
});
```

**Step 4: Update ProductCard Display**
```javascript
// frontend/src/components/ProductCard.jsx

// Add to JSX (in product-details section)
<p className="description">
  <span className="label">Description:</span> 
  {product.description || 'No description'}
</p>
```

**Step 5: Restart both servers**
```powershell
# Backend terminal: Ctrl+C, then
npm run dev

# Frontend terminal: Ctrl+C, then
npm run dev
```

**Testing:**
- Add a new product with description
- Verify it saves to database
- Verify it displays in product card

---

### How to Change Base API URL (Production Deployment)

**Current setup (hardcoded localhost):**
```javascript
axios.get('http://localhost:5000/api/products')
```

**Better approach using environment variables:**

**1. Create environment file:**
```bash
# frontend/.env.development
VITE_API_URL=http://localhost:5000/api

# frontend/.env.production
VITE_API_URL=https://api.yourdomain.com/api
```

**2. Update all API calls to use variable:**
```javascript
// frontend/src/App.jsx
const API_URL = import.meta.env.VITE_API_URL;

const fetchProducts = async () => {
  const response = await axios.get(`${API_URL}/products`);
  // ...
};
```

**3. Update ProductForm.jsx:**
```javascript
const API_URL = import.meta.env.VITE_API_URL;

await axios.post(`${API_URL}/product/add`, data);
```

**4. Update ProductCard.jsx:**
```javascript
const API_URL = import.meta.env.VITE_API_URL;

await axios.put(`${API_URL}/product/update/${product._id}`, data);
await axios.delete(`${API_URL}/product/delete/${product._id}`);
```

**Why this approach:**
- No code changes needed for different environments
- Automatically uses correct URL based on build mode
- `npm run dev` uses `.env.development`
- `npm run build` uses `.env.production`

---

### How to Change Styling Safely

**CSS Architecture:**
```
Global styles:     frontend/src/index.css      (CSS resets, fonts, base styles)
App layout:        frontend/src/App.css        (header, footer, main structure)
Component styles:  frontend/src/components/*.css (specific to each component)
```

**Safe styling changes:**

**1. Change color scheme (global):**
```css
/* frontend/src/index.css */
:root {
  --primary-color: #667eea;      /* Change to your brand color */
  --success-color: #2ecc71;
  --warning-color: #f39c12;
  --danger-color: #e74c3c;
}
```

**2. Modify product card colors:**
```css
/* frontend/src/components/ProductCard.css */

/* In-stock gradient (currently green) */
.product-card.in-stock {
  background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%);
}

/* Change to blue */
.product-card.in-stock {
  background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
}
```

**3. Change button styles:**
```css
/* frontend/src/components/ProductCard.css */

.update-btn {
  background: rgba(255, 255, 255, 0.3);  /* Current: semi-transparent white */
  border: 2px solid rgba(255, 255, 255, 0.5);
}

/* Change to solid color */
.update-btn {
  background: #3498db;  /* Solid blue */
  border: 2px solid #2980b9;
}
```

**4. Adjust font sizes:**
```css
/* frontend/src/App.css */

.app-header h1 {
  font-size: 2.5rem;  /* Increase from default */
}

.app-header p {
  font-size: 1.2rem;  /* Increase subheading */
}
```

**Best practices:**
- ✅ Modify existing CSS classes (no HTML changes needed)
- ✅ Use CSS custom properties (variables) for consistency
- ✅ Test changes with different screen sizes
- ❌ Avoid inline styles (keep separation of concerns)
- ❌ Don't modify grid/flexbox layouts unless you understand them

**Testing styling changes:**
- Save CSS file → Vite auto-reloads browser
- No server restart needed (CSS hot-reloading works)
- Check browser DevTools for CSS specificity issues

---

## Summary Checklist

**Before you start coding:**
- [ ] MongoDB service is running
- [ ] Ports 5000 and 5173 are free
- [ ] Node.js and npm installed

**To run the app:**
- [ ] Backend: `cd backend` → `npm install` → `npm run dev`
- [ ] Frontend: `cd frontend` → `npm install` → `npm run dev`
- [ ] Open `http://localhost:5173` in browser

**To modify the app:**
- [ ] New database field? Update schema → controller → form → card
- [ ] New API endpoint? Add route → controller function → frontend call
- [ ] Styling changes? Find component CSS file → modify → auto-reload

**Debugging:**
- [ ] Backend logs: Check terminal where `npm run dev` runs
- [ ] Frontend errors: Check browser DevTools Console tab
- [ ] API calls: Check browser DevTools Network tab
- [ ] Database queries: Use MongoDB Compass or `mongosh`

---

**This documentation reflects the actual codebase as of December 27, 2025. Always verify file paths and code snippets against your current version.**
