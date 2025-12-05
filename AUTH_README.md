# CollabSphere Authentication System

A complete authentication system with JWT, role-based access, and modern UI design.

## 🎨 Design System

### Brand Colors
- **Primary**: `#004AAD` - Main brand color
- **Secondary**: `#00A0E4` - Accent actions
- **Accent**: `#FFC235` - Highlights
- **Background**: `#F4F7FA` - Page background
- **Text**: `#1A1A1A` - Primary text

### Typography
- **Font Family**: Poppins, Inter, Sans-serif
- **Button Radius**: 14px
- **Card Radius**: 20px
- **Input Radius**: 10px

## 📱 Pages & Features

### 1. Landing Page (`/`)
- **About Us** section with platform description
- **Login** and **Sign Up** cards
- Features showcase for different user types
- Clean, modern design with brand colors

### 2. Login Page (`/login`)
- Role selection (Expert/Startup/VC)
- Email and password authentication
- Password visibility toggle
- Forgot password link
- Form validation with error messages
- JWT token authentication

### 3. Signup Page (`/signup`)
- Dynamic role-based forms
- Common fields: username, email, password
- Role-specific fields:
  
  **Industry Expert / Student / Freelancer:**
  - Industry Type (dropdown)
  - Domains of Interest (multi-select)
  - Skills (tag input)
  - Expertise Level (dropdown)
  - Tools Known (tag input)
  
  **Startup / Organisation:**
  - Industry Related (dropdown)
  - Domains (multi-select)
  - Company Size (dropdown)
  
  **Venture Capitalist:**
  - Years of Investment Experience (number)
  - Investment Sectors (multi-select)

### 4. Dashboard Page (`/dashboard`)
- Protected route (requires authentication)
- Displays user profile information
- Role-specific data display
- Logout functionality

## 🎯 User Roles

### Expert (Industry Expert / Student / Freelancer)
Individual contributors, professionals, students, and freelancers looking to collaborate and showcase expertise.

### Startup (Startup / Organisation)
Companies and organizations seeking talent, partnerships, and investment opportunities.

### VC (Venture Capitalist)
Investors looking for promising startups and investment opportunities.

## 🔐 Authentication Flow

### Signup
1. User selects role (Expert/Startup/VC)
2. Fills common fields (username, email, password)
3. Completes role-specific fields
4. Frontend validation
5. Backend creates user with hashed password (bcrypt)
6. JWT token generated and returned
7. User automatically logged in and redirected to dashboard

### Login
1. User selects role
2. Enters email and password
3. Backend verifies credentials
4. Checks role matches account
5. JWT token generated and returned
6. Token stored in localStorage
7. User redirected to dashboard

### Protected Routes
- JWT token sent in Authorization header
- Backend middleware verifies token
- User data attached to request
- Access granted/denied based on authentication

## 🛠️ Technical Stack

### Frontend
- **React 18** - UI library
- **React Router** - Routing
- **TailwindCSS** - Styling
- **Axios** - HTTP client
- **Context API** - State management

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cookie-parser** - Cookie handling

## 📦 Installation

### Backend Setup
```bash
cd backend
npm install
```

Create `.env` file:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/collabsphere
JWT_SECRET=your_super_secret_jwt_key_change_this
```

Start backend:
```bash
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 🔑 API Endpoints

### Authentication Routes (`/api/auth`)

#### POST `/api/auth/signup`
Register a new user

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "role": "expert",
  "industryType": "Technology",
  "domains": ["Web Development", "AI/ML"],
  "skills": ["JavaScript", "Python", "React"],
  "expertiseLevel": "Advanced",
  "tools": ["VS Code", "Git", "Docker"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "expert",
    ...
  }
}
```

#### POST `/api/auth/login`
Login existing user

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123",
  "role": "expert"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "expert",
    ...
  }
}
```

#### GET `/api/auth/me`
Get current user (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "...",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "expert",
    ...
  }
}
```

#### POST `/api/auth/logout`
Logout user (Protected)

**Headers:**
```
Authorization: Bearer <token>
```

## 🎨 Components

### Form Components

#### `FormInput`
Text/email/password input with validation
- Label with required indicator
- Error message display
- Password visibility toggle
- Custom styling

#### `Dropdown`
Select dropdown for single choice
- Label and validation
- Custom styling
- Placeholder support

#### `MultiSelect`
Multi-selection dropdown
- Visual chips for selected items
- Checkbox interface
- Search/filter support

#### `TagInput`
Tag input for skills/tools
- Press Enter or comma to add
- Backspace to remove
- Visual tags with remove button

#### `RoleSelector`
Visual role selection cards
- Icon representation
- Description text
- Active state styling

### Layout Components

#### `ProtectedRoute`
Route wrapper for authentication
- Checks auth state
- Shows loading spinner
- Redirects to login if not authenticated

### Context

#### `AuthContext`
Global authentication state
- User data
- Login/signup/logout functions
- Loading state
- Authentication status

## 🎯 Form Validation

### Client-Side
- Required field validation
- Email format validation
- Password length (min 8 characters)
- Password confirmation match
- Role-specific required fields

### Server-Side
- Mongoose schema validation
- Duplicate email/username check
- Password hashing before storage
- Role verification on login

## 🔒 Security Features

1. **Password Hashing**: bcrypt with salt rounds
2. **JWT Tokens**: Secure token generation
3. **Protected Routes**: Middleware authentication
4. **Input Validation**: Client and server validation
5. **Error Handling**: Secure error messages
6. **CORS**: Cross-origin protection

## 🚀 Running the Application

1. **Start MongoDB**
```bash
# Local MongoDB
mongod
```

2. **Start Backend**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

3. **Start Frontend**
```bash
cd frontend
npm run dev
# App runs on http://localhost:3000
```

4. **Visit Application**
- Landing: `http://localhost:3000`
- Login: `http://localhost:3000/login`
- Signup: `http://localhost:3000/signup`

## 📝 Testing the Flow

### Test Signup
1. Go to `/signup`
2. Select a role (e.g., "Industry Expert")
3. Fill in all fields:
   - Username: testuser
   - Email: test@example.com
   - Password: password123
   - Confirm Password: password123
   - Industry Type: Technology
   - Domains: Web Development, AI/ML
   - Skills: JavaScript, React, Node.js
   - Expertise Level: Advanced
   - Tools: VS Code, Git
4. Click "Create Account"
5. Redirected to Dashboard

### Test Login
1. Go to `/login`
2. Select same role as signup
3. Enter email and password
4. Click "Login"
5. Redirected to Dashboard

### Test Protected Route
1. Logout from dashboard
2. Try accessing `/dashboard` directly
3. Redirected to `/login`
4. Login again
5. Access granted to dashboard

## 🎨 UI Customization

All styles use CSS variables defined in `index.css`:
```css
--primary-color: #004AAD;
--secondary-color: #00A0E4;
--accent-color: #FFC235;
--background-color: #F4F7FA;
--text-color: #1A1A1A;
```

Modify these to change the entire color scheme!

## 🐛 Common Issues

### Frontend can't connect to backend
- Check backend is running on port 5000
- Check CORS is enabled
- Verify proxy in vite.config.js

### JWT token invalid
- Check JWT_SECRET matches in .env
- Verify token is being sent in headers
- Check token hasn't expired

### MongoDB connection failed
- Verify MongoDB is running
- Check MONGODB_URI in .env
- Ensure database permissions

## 📚 Next Steps

- [ ] Email verification
- [ ] Password reset functionality
- [ ] OAuth integration (Google, GitHub)
- [ ] Profile editing
- [ ] Avatar upload
- [ ] Two-factor authentication
- [ ] Session management
- [ ] Remember me functionality
- [ ] Activity logging

---

**Built with ❤️ for CollabSphere**
