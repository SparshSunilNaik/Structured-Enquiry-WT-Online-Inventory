# 📦 MERN Stack Inventory Management System

A complete full-stack inventory management application built with MongoDB, Express.js, React, and Node.js.

## 🚀 Features

### Backend
- ✅ RESTful API with Express.js
- ✅ MongoDB database with Mongoose ODM
- ✅ Complete CRUD operations for products
- ✅ Comprehensive validation (price > 0, quantity >= 0)
- ✅ Proper HTTP status codes and error handling
- ✅ CORS enabled for frontend communication

### Frontend
- ✅ Modern React UI with functional components
- ✅ Real-time product management
- ✅ Dynamic stock status indicators (In Stock, Low Stock, Out of Stock)
- ✅ Form validation with error/success messages
- ✅ Responsive design with beautiful gradients
- ✅ Loading and error states
- ✅ No page reload required for updates

## 📋 Prerequisites

Before running this project, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)

## 🛠️ Installation & Setup

### Step 1: Verify MongoDB is Running

1. Open a new terminal/command prompt
2. Start MongoDB service:
   ```bash
   # On Windows (if MongoDB is installed as a service)
   net start MongoDB
   
   # OR run mongod directly
   mongod
   ```
3. Verify MongoDB is running on `mongodb://127.0.0.1:27017`

### Step 2: Backend Setup

1. Open a terminal in the project root directory
2. Navigate to backend folder:
   ```bash
   cd backend
   ```

3. Dependencies are already installed, but if needed:
   ```bash
   npm install
   ```

4. Start the backend server:
   ```bash
   npm run dev
   ```

5. You should see:
   ```
   ✅ Connected to MongoDB successfully
   📊 Database: inventoryDB
   🚀 Server is running on http://localhost:5000
   ```

### Step 3: Frontend Setup

1. Open a **NEW** terminal/command prompt
2. Navigate to frontend folder from project root:
   ```bash
   cd frontend
   ```

3. Dependencies are already installed, but if needed:
   ```bash
   npm install
   ```

4. Start the React development server:
   ```bash
   npm run dev
   ```

5. You should see:
   ```
   VITE ready in XXX ms
   ➜  Local:   http://localhost:5173/
   ```

### Step 4: Access the Application

1. Open your browser and go to: **http://localhost:5173**
2. The application should load with the Inventory Management System

## 🎯 API Endpoints

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| GET | `/products` | Get all products | - |
| POST | `/product/add` | Add new product | `{ name, category, price, quantity }` |
| PUT | `/product/update/:id` | Update product stock | `{ quantity }` |

### Example API Requests

#### Get All Products
```bash
GET http://localhost:5000/api/products
```

#### Add Product
```bash
POST http://localhost:5000/api/product/add
Content-Type: application/json

{
  "name": "Laptop",
  "category": "Electronics",
  "price": 999.99,
  "quantity": 50
}
```

#### Update Stock
```bash
PUT http://localhost:5000/api/product/update/[product_id]
Content-Type: application/json

{
  "quantity": 75
}
```

## 🧪 Testing the Application

### Test 1: Add Products

1. Fill out the "Add New Product" form with:
   - **Name**: Laptop
   - **Category**: Electronics
   - **Price**: 999.99
   - **Quantity**: 50

2. Click "Add Product"
3. Product should appear in the inventory list below

### Test 2: Validation

Try adding a product with:
- Empty fields → Should show "All fields are required"
- Price = 0 or negative → Should show "Price must be greater than 0"
- Negative quantity → Should show "Quantity cannot be negative"

### Test 3: Update Stock

1. Find a product in the inventory
2. Change the quantity in the "Update Stock" field
3. Click "Update"
4. The product card should reflect the new quantity
5. Stock status badge should update (In Stock/Low Stock/Out of Stock)

### Test 4: Stock Status Indicators

- **Green (In Stock)**: Quantity >= 10
- **Orange (Low Stock)**: Quantity 1-9
- **Red (Out of Stock)**: Quantity = 0

## 📁 Project Structure

```
Structured-Enquiry/
├── backend/
│   ├── controllers/
│   │   └── productController.js
│   ├── models/
│   │   └── Product.js
│   ├── routes/
│   │   └── productRoutes.js
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ProductCard.jsx
    │   │   ├── ProductCard.css
    │   │   ├── ProductForm.jsx
    │   │   ├── ProductForm.css
    │   │   ├── ProductList.jsx
    │   │   └── ProductList.css
    │   ├── App.jsx
    │   ├── App.css
    │   ├── index.css
    │   └── main.jsx
    └── package.json
```

## 🔧 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `net start MongoDB` (Windows)
- Check if MongoDB is listening on port 27017
- Verify connection string: `mongodb://127.0.0.1:27017/inventoryDB`

### Port Already in Use
- **Backend (5000)**: Change PORT in `backend/server.js`
- **Frontend (5173)**: Vite will automatically suggest another port

### CORS Errors
- Ensure backend server is running on port 5000
- Check that CORS is enabled in `server.js`

### Frontend Not Updating
- Check browser console for errors
- Verify backend API is responding
- Check network tab in browser DevTools

## 🎨 Features Showcase

- **Modern UI**: Gradient backgrounds with glassmorphism effects
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Updates**: No page refresh needed
- **Visual Feedback**: Loading spinners, success/error messages
- **Stock Indicators**: Color-coded badges for stock status
- **Smooth Animations**: Hover effects and transitions

## 📝 Technologies Used

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- CORS

### Frontend
- React (Vite)
- Axios
- CSS3 (Gradients, Animations, Flexbox, Grid)

## 👨‍💻 Development Scripts

### Backend
```bash
npm start      # Run in production mode
npm run dev    # Run with nodemon (auto-restart)
```

### Frontend
```bash
npm run dev    # Start development server
npm run build  # Build for production
npm run preview # Preview production build
```

## 🎯 Success Criteria

✅ Backend initialized from scratch with npm init  
✅ All dependencies installed explicitly  
✅ MongoDB connection established  
✅ Product schema with validation implemented  
✅ REST API endpoints working  
✅ Frontend React app created from scratch  
✅ Functional components with hooks (useState, useEffect)  
✅ Dynamic UI updates without page reload  
✅ Comprehensive validation and error handling  
✅ Modern, responsive UI design  
✅ Complete testing instructions provided  

## 📞 Support

If you encounter any issues:
1. Check that MongoDB is running
2. Verify both servers are running (backend on 5000, frontend on 5173)
3. Check browser console for errors
4. Review the troubleshooting section above

---

**Built with ❤️ using the MERN Stack**
