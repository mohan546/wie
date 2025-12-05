# ✅ Installation Checklist

Use this checklist to ensure everything is set up correctly.

## 📋 Pre-Installation

- [ ] Node.js v18+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] MongoDB installed (`mongod --version`)
- [ ] MongoDB running (`mongod` or check services)
- [ ] Git installed (optional, for version control)

## 🔧 Backend Setup

### 1. Dependencies
- [ ] Navigate to backend folder (`cd backend`)
- [ ] Run `npm install`
- [ ] Verify these packages installed:
  - [ ] express
  - [ ] mongoose
  - [ ] cors
  - [ ] dotenv
  - [ ] bcryptjs
  - [ ] jsonwebtoken
  - [ ] cookie-parser

### 2. Environment Configuration
- [ ] Copy `.env.example` to `.env`
- [ ] Set `NODE_ENV=development`
- [ ] Set `PORT=5000`
- [ ] Configure `MONGODB_URI` (local or Atlas)
- [ ] Set strong `JWT_SECRET`

### 3. Database
- [ ] MongoDB running locally OR
- [ ] MongoDB Atlas cluster created
- [ ] Connection string tested
- [ ] Database name set: `collabsphere`

### 4. Start Backend
- [ ] Run `npm run dev`
- [ ] No errors in console
- [ ] See "✅ MongoDB Connected"
- [ ] See "🚀 Server running on port 5000"
- [ ] Test: Visit `http://localhost:5000`

## 🎨 Frontend Setup

### 1. Dependencies
- [ ] Navigate to frontend folder (`cd frontend`)
- [ ] Run `npm install`
- [ ] Verify these packages installed:
  - [ ] react
  - [ ] react-dom
  - [ ] react-router-dom
  - [ ] axios
  - [ ] vite
  - [ ] tailwindcss
  - [ ] postcss
  - [ ] autoprefixer

### 2. Configuration
- [ ] `vite.config.js` has proxy to port 5000
- [ ] `tailwind.config.js` configured
- [ ] `postcss.config.js` configured
- [ ] Poppins font imported in `index.css`

### 3. Start Frontend
- [ ] Run `npm run dev`
- [ ] No errors in console
- [ ] See "VITE ready in XXXms"
- [ ] See "Local: http://localhost:3000"
- [ ] Browser opens automatically

## 🧪 Testing

### Landing Page
- [ ] Visit `http://localhost:3000`
- [ ] See CollabSphere header
- [ ] See About Us card
- [ ] See Login and Signup cards
- [ ] See Features section
- [ ] All styling looks correct
- [ ] No console errors

### Component Showcase
- [ ] Visit `http://localhost:3000/components`
- [ ] All components render
- [ ] Interactive elements work
- [ ] Colors match brand palette

### Signup Flow
- [ ] Click "Create New Account"
- [ ] Select role: "Industry Expert"
- [ ] Fill username: `testuser`
- [ ] Fill email: `test@example.com`
- [ ] Fill password: `Test@12345`
- [ ] Confirm password matches
- [ ] Select Industry Type
- [ ] Add domains (multi-select works)
- [ ] Add skills (tag input works)
- [ ] Select expertise level
- [ ] Add tools (optional)
- [ ] Click "Create Account"
- [ ] No errors shown
- [ ] Redirected to `/dashboard`
- [ ] User info displayed correctly

### Login Flow
- [ ] Logout from dashboard
- [ ] Click "Login to Your Account"
- [ ] Select same role as signup
- [ ] Enter email: `test@example.com`
- [ ] Enter password: `Test@12345`
- [ ] Click "Login"
- [ ] Redirected to `/dashboard`
- [ ] User data shown

### Protected Routes
- [ ] Logout
- [ ] Try accessing `/dashboard` directly
- [ ] Redirected to `/login`
- [ ] Login again
- [ ] Access granted

### API Testing
- [ ] Backend running
- [ ] Test: `http://localhost:5000/api/test`
- [ ] Returns: `{ success: true, message: "API is working! 🎉" }`

## 🔐 Security Checks

- [ ] Passwords are hashed (check MongoDB)
- [ ] JWT tokens generated on login/signup
- [ ] Token stored in localStorage
- [ ] Protected routes require authentication
- [ ] Invalid credentials rejected
- [ ] Role mismatch rejected on login

## 🎨 UI/UX Checks

### Visual
- [ ] Brand colors consistent (#004AAD, #00A0E4, #FFC235)
- [ ] Poppins font loads correctly
- [ ] Button radius: 14px
- [ ] Card radius: 20px
- [ ] Shadows render properly
- [ ] Hover effects work

### Responsive
- [ ] Desktop: 1920px - Layout correct
- [ ] Laptop: 1024px - Readable
- [ ] Tablet: 768px - 2 columns
- [ ] Mobile: 375px - 1 column stacked

### Interactions
- [ ] Buttons have hover effects
- [ ] Cards elevate on hover
- [ ] Forms validate input
- [ ] Error messages show
- [ ] Success feedback visible
- [ ] Loading states work

## 📝 Documentation

- [ ] `README.md` - Main docs
- [ ] `AUTH_README.md` - Auth details
- [ ] `QUICK_START.md` - Setup guide
- [ ] `UI_GUIDE.md` - Design system
- [ ] `IMPLEMENTATION_SUMMARY.md` - What was built

## 🚀 Production Ready

- [ ] All tests passing
- [ ] No console errors
- [ ] No console warnings
- [ ] Environment variables set
- [ ] Database connected
- [ ] API endpoints working
- [ ] Frontend builds successfully (`npm run build`)

## 🐛 Common Issues

### MongoDB Connection Failed
- [ ] MongoDB service running
- [ ] Connection string correct
- [ ] Network access configured (Atlas)
- [ ] Firewall not blocking

### Frontend Can't Reach Backend
- [ ] Backend running on port 5000
- [ ] CORS enabled in backend
- [ ] Proxy configured in vite.config.js
- [ ] No firewall blocking

### JWT Invalid/Expired
- [ ] JWT_SECRET matches in .env
- [ ] Token not expired (7 days)
- [ ] Token sent in Authorization header
- [ ] Bearer prefix included

### Styles Not Loading
- [ ] npm install completed
- [ ] TailwindCSS configured
- [ ] PostCSS configured
- [ ] Index.css imported in main.jsx
- [ ] Browser cache cleared

## ✅ Final Verification

Run through this complete flow:

1. [ ] Open `http://localhost:3000`
2. [ ] View landing page
3. [ ] Click "Create New Account"
4. [ ] Complete signup form
5. [ ] See dashboard with user data
6. [ ] Logout
7. [ ] Login again
8. [ ] View dashboard
9. [ ] Visit `/components` showcase
10. [ ] No errors anywhere

## 🎉 Success Criteria

✅ Backend server running without errors  
✅ Frontend dev server running  
✅ MongoDB connected  
✅ Can create account  
✅ Can login  
✅ Can access dashboard  
✅ Protected routes work  
✅ UI looks professional  
✅ No console errors  

---

**If all items checked ✅ - Your CollabSphere Authentication System is ready!**

## 📞 Need Help?

Check the documentation:
- Setup issues → `QUICK_START.md`
- Auth questions → `AUTH_README.md`
- UI/styling → `UI_GUIDE.md`
- API details → `AUTH_README.md` (API section)

**Happy Coding! 🚀**
