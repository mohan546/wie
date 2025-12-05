# 🚀 Quick Start Guide - CollabSphere Authentication

## Prerequisites
- Node.js v18+ installed
- MongoDB installed and running
- npm or yarn

## ⚡ Fast Setup (5 minutes)

### Step 1: Install Backend Dependencies
```powershell
cd backend
npm install
```

### Step 2: Configure Backend Environment
Create `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/collabsphere
JWT_SECRET=collabsphere_secret_2025_change_this_in_production
```

### Step 3: Start Backend Server
```powershell
npm run dev
```
✅ Backend running on `http://localhost:5000`

### Step 4: Install Frontend Dependencies
Open new terminal:
```powershell
cd frontend
npm install
```

### Step 5: Start Frontend
```powershell
npm run dev
```
✅ Frontend running on `http://localhost:3000`

## 🎯 Test the Application

### 1. Visit Landing Page
Open browser: `http://localhost:3000`

### 2. Create Account
1. Click "Create New Account"
2. Select role: "Industry Expert / Student / Freelancer"
3. Fill in details:
   - Username: `demo_user`
   - Email: `demo@collabsphere.com`
   - Password: `Demo@123456`
   - Confirm Password: `Demo@123456`
   - Industry Type: `Technology`
   - Domains: Select `Web Development`, `AI/ML`
   - Skills: Add `JavaScript`, `React`, `Node.js`
   - Expertise Level: `Advanced`
   - Tools: Add `VS Code`, `Git`, `Docker`
4. Click "Create Account"
5. ✅ Automatically logged in and redirected to Dashboard!

### 3. View Dashboard
- See your profile information
- All your skills and domains displayed
- Role-specific data shown

### 4. Test Logout & Login
1. Click "Logout"
2. Click "Login to Your Account"
3. Select same role: "Industry Expert / Student / Freelancer"
4. Enter:
   - Email: `demo@collabsphere.com`
   - Password: `Demo@123456`
5. Click "Login"
6. ✅ Back to Dashboard!

## 🎨 Pages Overview

| Page | URL | Description |
|------|-----|-------------|
| Landing | `/` | Homepage with About and Login/Signup cards |
| Login | `/login` | Role-based login form |
| Signup | `/signup` | Dynamic signup with role-specific fields |
| Dashboard | `/dashboard` | Protected user profile page |

## 🔐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user (protected) |
| POST | `/api/auth/logout` | Logout user (protected) |

## 📋 Test Different Roles

### Test as Startup/Organisation
**Signup with:**
- Role: Startup / Organisation
- Industry Related: Finance
- Domains: FinTech, AI/ML
- Company Size: 11-50

### Test as Venture Capitalist
**Signup with:**
- Role: Venture Capitalist
- Investment Experience: 5 years
- Investment Sectors: SaaS, FinTech, AI/ML

## 🎨 Brand Colors

All UI uses CollabSphere brand palette:
- **Primary Blue**: `#004AAD`
- **Secondary Blue**: `#00A0E4`
- **Accent Yellow**: `#FFC235`
- **Background**: `#F4F7FA`

## 🛠️ Troubleshooting

### Backend won't start
```powershell
# Check if MongoDB is running
mongod --version

# Start MongoDB (if not running)
mongod

# Clear and reinstall dependencies
cd backend
rm -r node_modules
npm install
```

### Frontend won't start
```powershell
# Clear and reinstall
cd frontend
rm -r node_modules
npm install
npm run dev
```

### Can't login/signup
- Check backend is running on port 5000
- Open browser console (F12) for errors
- Check MongoDB is running
- Verify .env file exists in backend

## 🎯 What's Included

### Frontend Features ✅
- Modern, aesthetic UI with brand colors
- Responsive design (mobile-friendly)
- Role-based dynamic forms
- Real-time form validation
- Password visibility toggle
- Multi-select components
- Tag input for skills/tools
- Protected routes
- JWT authentication
- Context API state management

### Backend Features ✅
- RESTful API with Express
- MongoDB database with Mongoose
- JWT authentication
- Password hashing with bcrypt
- Role-based user models
- Protected route middleware
- Input validation
- Error handling
- CORS enabled

## 📱 Mobile Responsive
All pages are fully responsive and work on:
- ✅ Desktop (1920px+)
- ✅ Laptop (1024px+)
- ✅ Tablet (768px+)
- ✅ Mobile (320px+)

## 🎓 Learning Resources

**Key Files to Explore:**
- `frontend/src/pages/LoginPage.jsx` - Login UI
- `frontend/src/pages/SignupPage.jsx` - Signup UI with dynamic forms
- `frontend/src/context/AuthContext.jsx` - Auth state management
- `backend/src/controllers/authController.js` - Auth logic
- `backend/src/models/User.js` - User schema
- `backend/src/middleware/authMiddleware.js` - JWT verification

## 🚀 Production Deployment

Before deploying:
1. ✅ Change JWT_SECRET to strong random string
2. ✅ Update MONGODB_URI to production database
3. ✅ Set NODE_ENV=production
4. ✅ Enable HTTPS
5. ✅ Configure CORS for production domain
6. ✅ Build frontend: `npm run build`

---

**Need Help?** Check `AUTH_README.md` for detailed documentation!

**Happy Coding! 🎉**
