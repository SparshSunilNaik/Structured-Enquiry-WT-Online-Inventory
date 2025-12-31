# 🔐 Login System - Quick Start Guide

## Demo Credentials

### 👨‍💼 Admin Account
```
Email: admin@example.com
Password: admin123
```
**Permissions**: Full access - Can view, add, update, and delete products

### 👤 User Account
```
Email: user@example.com
Password: user123
```
**Permissions**: Read-only - Can only view products

---

## How to Use

### 1. Start the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 2. Access the Application
Open your browser to: `http://localhost:5173`

### 3. Login
- You'll see the login page automatically
- Enter one of the demo credentials above
- Click "Login"

### 4. Test Admin Features
Login as admin and try:
- ✅ Adding a new product
- ✅ Updating stock quantities
- ✅ Deleting products
- ✅ Viewing all products

### 5. Test User Features
Logout and login as user:
- ✅ View all products
- ❌ No "Add Product" form visible
- ❌ No Update/Delete buttons on product cards

---

## What Changed?

### Backend (4 files)
1. **`backend/routes/authRoutes.js`** - NEW
   - Login endpoint
   - Validates credentials
   - Returns user role

2. **`backend/middleware/authMiddleware.js`** - NEW
   - `requireAdmin` middleware
   - Protects admin-only routes

3. **`backend/routes/productRoutes.js`** - MODIFIED
   - Added middleware to protect add/update/delete routes
   - Only admins can modify products

4. **`backend/server.js`** - MODIFIED
   - Registered auth routes

### Frontend (7 files)
1. **`frontend/src/components/Login.jsx`** - NEW
   - Login form component
   - Handles authentication

2. **`frontend/src/components/Login.css`** - NEW
   - Login page styling

3. **`frontend/src/App.jsx`** - MODIFIED
   - Authentication state management
   - Conditional rendering based on login status
   - Shows user info and logout button

4. **`frontend/src/App.css`** - MODIFIED
   - Styles for user info and logout button

5. **`frontend/src/components/ProductForm.jsx`** - MODIFIED
   - Sends role in API headers
   - Only shown to admins

6. **`frontend/src/components/ProductList.jsx`** - MODIFIED
   - Passes role to product cards

7. **`frontend/src/components/ProductCard.jsx`** - MODIFIED
   - Conditionally shows update/delete controls
   - Only admins see these controls

---

## Testing the Backend

Run the test script:
```powershell
.\test-login.ps1
```

This will test:
- ✅ Admin login
- ✅ User login
- ✅ Invalid login (should fail)
- ✅ User trying to add product (should be denied)
- ✅ Admin adding product (should succeed)
- ✅ Getting products (accessible to all)

---

## Key Features

### 🔒 Authentication
- Simple email/password login
- No external libraries (academic project)
- Session persistence via localStorage
- Auto-login on page refresh

### 👥 Role-Based Access Control
- Two roles: Admin and User
- Frontend hides features based on role
- Backend enforces permissions via middleware
- Double protection (UI + API)

### 🎨 User Experience
- Clean login page with gradient background
- User role displayed in header
- Easy logout button
- Smooth transitions

### 🛡️ Security (Backend)
- Middleware protects admin routes
- Role validation on every protected request
- Proper HTTP status codes (401, 403)

---

## Architecture

### Authentication Flow
```
1. User enters credentials
2. Frontend → POST /api/login
3. Backend validates credentials
4. Backend returns role
5. Frontend stores in localStorage
6. Frontend updates UI based on role
```

### Authorization Flow
```
1. User performs action (e.g., add product)
2. Frontend sends request with role header
3. Backend middleware checks role
4. If admin → Allow
5. If not admin → Deny (403)
```

---

## Important Notes

⚠️ **This is a simplified implementation for educational purposes**

**What it has:**
- ✅ Simple authentication
- ✅ Role-based access control
- ✅ Session persistence
- ✅ Clean separation of concerns

**What it doesn't have (for production you'd need):**
- ❌ Password hashing
- ❌ JWT tokens
- ❌ Database for users
- ❌ Server-side sessions
- ❌ Rate limiting
- ❌ CSRF protection

---

## Troubleshooting

### Login not working?
- Check backend is running on port 5000
- Check browser console for errors
- Verify credentials are correct

### Can't see admin features?
- Make sure you logged in as admin
- Check localStorage has `userRole: "admin"`
- Try logging out and back in

### API requests failing?
- Check backend logs for errors
- Verify role header is being sent
- Check MongoDB is running

---

## File Structure

```
Structured-Enquiry/
├── backend/
│   ├── middleware/
│   │   └── authMiddleware.js    ← NEW: Role protection
│   ├── routes/
│   │   ├── authRoutes.js        ← NEW: Login endpoint
│   │   └── productRoutes.js     ← MODIFIED: Protected routes
│   └── server.js                ← MODIFIED: Auth routes added
│
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Login.jsx        ← NEW: Login component
│       │   ├── Login.css        ← NEW: Login styles
│       │   ├── ProductForm.jsx  ← MODIFIED: Role header
│       │   ├── ProductList.jsx  ← MODIFIED: Pass role
│       │   └── ProductCard.jsx  ← MODIFIED: Conditional UI
│       ├── App.jsx              ← MODIFIED: Auth logic
│       └── App.css              ← MODIFIED: User info styles
│
├── LOGIN_SYSTEM_CHANGES.md      ← Detailed documentation
├── test-login.ps1               ← Backend test script
└── README_LOGIN.md              ← This file
```

---

## Next Steps

1. ✅ Start backend and frontend
2. ✅ Test admin login and features
3. ✅ Test user login and restrictions
4. ✅ Test logout and re-login
5. ✅ Verify session persistence (refresh page)

---

## Support

For detailed implementation details, see:
- `LOGIN_SYSTEM_CHANGES.md` - Complete technical documentation
- `DEV_NOTES.md` - Original project documentation

---

**Built with ❤️ for Web Technology Course**
