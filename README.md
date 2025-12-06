# CollabSphere - Full Stack Project with Authentication

A modern full-stack collaborative platform with **Vite + React + TailwindCSS** frontend and **Node.js + Express + MongoDB** backend, featuring complete JWT authentication with role-based access control and **real-time WebSocket notifications**.

## 🎉 Latest Features

✅ **Landing Page** with About Us and Login/Signup cards  
✅ **Role-Based Authentication** (Expert/Startup/VC)  
✅ **Dynamic Signup Forms** with role-specific fields  
✅ **JWT Token Authentication** with bcrypt password hashing  
✅ **Protected Routes** with middleware  
✅ **Real-Time Notifications** with Socket.IO  
✅ **Toast Pop-ups** with sound alerts  
✅ **Modern UI** with CollabSphere brand colors  

👉 **[Quick Start Guide](QUICK_START.md)** | **[Auth Documentation](AUTH_README.md)** | **[Real-Time Notifications](REAL_TIME_NOTIFICATIONS.md)**

## 📁 Project Structure

```
CollabSphere/
│
├── frontend/          # Vite + React + TailwindCSS
│   ├── src/
│   │   ├── api/       # API configuration (Axios)
│   │   ├── components/  # Reusable components
│   │   ├── pages/     # Page components
│   │   ├── context/   # React Context
│   │   ├── hooks/     # Custom hooks
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── backend/           # Node.js + Express + MongoDB
    ├── src/
    │   ├── config/
    │   │   └── db.js  # MongoDB connection
    │   ├── controllers/  # Route controllers
    │   ├── models/    # Mongoose models
    │   ├── routes/    # API routes
    │   └── server.js  # Entry point
    ├── package.json
    └── .env.example
```

## 🚀 Technology Stack

### Frontend
- **Vite** - Lightning-fast build tool
- **React 18** - UI library
- **TailwindCSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client with interceptors

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

## 📋 Prerequisites

Before you begin, ensure you have installed:
- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)

## 🛠️ Installation & Setup

### 1️⃣ Clone the Repository

```bash
cd m:\Codes\Web Dev\Projects\CollabSphere
```

---

### 2️⃣ Backend Setup

#### Navigate to backend folder
```bash
cd backend
```

#### Install dependencies
```bash
npm install
```

#### Configure environment variables
```bash
# Copy the example env file
cp .env.example .env
```

#### Edit `.env` file with your MongoDB connection string
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/collabsphere
```

For **MongoDB Atlas**, use:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/collabsphere?retryWrites=true&w=majority
```

#### Start the backend server
```bash
# Development mode (with auto-restart)
npm run dev

# Or production mode
npm start
```

**Backend will run on:** `http://localhost:5000`

---

### 3️⃣ Frontend Setup

#### Open a new terminal and navigate to frontend folder
```bash
cd frontend
```

#### Install dependencies
```bash
npm install
```

#### Start the development server
```bash
npm run dev
```

**Frontend will run on:** `http://localhost:3000`

---

## 🎯 Running Both Servers

### Option 1: Two Terminals

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

### Option 2: Using PowerShell (Windows)

```powershell
# Start backend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"

# Start frontend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"
```

---

## 📡 API Endpoints

### Test Endpoint
- **GET** `/api/test` - Test if API is working

### Example CRUD Endpoints
- **GET** `/api/examples` - Get all examples
- **GET** `/api/examples/:id` - Get single example
- **POST** `/api/examples` - Create new example
- **PUT** `/api/examples/:id` - Update example
- **DELETE** `/api/examples/:id` - Delete example

### Example Request Body (POST/PUT)
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "description": "Sample description"
}
```

---

## 🧪 Testing the API

### Using the Frontend
1. Open `http://localhost:3000`
2. Click the "Test API Connection" button on the home page

### Using Browser
Navigate to: `http://localhost:5000/api/test`

### Using cURL
```bash
curl http://localhost:5000/api/test
```

### Using Postman or Thunder Client
Import the endpoints and test CRUD operations.

---

## 📂 Key Features

### Frontend
✅ Vite for blazing-fast HMR (Hot Module Replacement)  
✅ TailwindCSS fully configured with custom styling  
✅ Axios configured with base URL and interceptors  
✅ Proxy setup in Vite for API calls  
✅ Clean folder structure with components, pages, hooks, and context  
✅ Sample pages and components included  
✅ React Router for navigation  

### Backend
✅ Express server with CORS enabled  
✅ MongoDB connection with Mongoose  
✅ Environment variables with dotenv  
✅ RESTful API structure  
✅ Error handling middleware  
✅ Sample CRUD operations  
✅ Validation with Mongoose schemas  

---

## 🌐 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/collabsphere
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

---

## 🎯 Authentication System

### Pages
- **Landing Page** (`/`) - About Us, Login/Signup cards
- **Login Page** (`/login`) - Role-based login with JWT
- **Signup Page** (`/signup`) - Dynamic forms based on role
- **Dashboard** (`/dashboard`) - Protected user profile page

### User Roles

#### 1️⃣ Industry Expert / Student / Freelancer
Fields: Industry Type, Domains, Skills, Expertise Level, Tools

#### 2️⃣ Startup / Organisation  
Fields: Industry, Domains, Company Size

#### 3️⃣ Venture Capitalist
Fields: Investment Experience, Investment Sectors

### API Endpoints
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user  
- `GET /api/auth/me` - Get current user (protected)
- `POST /api/auth/logout` - Logout user (protected)

👉 **See [AUTH_README.md](AUTH_README.md) for detailed authentication documentation**

---

## 🔧 Development Scripts

### Frontend
```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

### Backend
```bash
npm start        # Start server
npm run dev      # Start with auto-restart (Node --watch)
```

---

## 📦 Production Build

### Frontend
```bash
cd frontend
npm run build
```
The build files will be in `frontend/dist/`

### Backend
Set `NODE_ENV=production` in `.env` and run:
```bash
cd backend
npm start
```

---

## 🛡️ Security Notes

- Never commit `.env` files to version control
- Use strong JWT secrets in production
- Validate and sanitize all user inputs
- Use HTTPS in production
- Keep dependencies updated

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the ISC License.

---

## 💡 Next Steps

- Add authentication (JWT)
- Implement user registration/login
- Add more models and routes
- Set up state management (Redux/Zustand)
- Add form validation
- Implement file uploads
- Add unit and integration tests
- Set up CI/CD pipeline

---

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

**Happy Coding! 🚀**
