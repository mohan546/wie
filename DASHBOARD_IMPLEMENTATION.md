# CollabSphere - Role-Based Dashboard System

## Implementation Summary

This document outlines the complete role-based dashboard system implementation for CollabSphere.

---

## Frontend Components

### Reusable Components
1. **StatCard** (`frontend/src/components/StatCard.jsx`)
   - Displays statistics with gradient backgrounds
   - Props: title, value, icon, gradient, trend, loading
   - Used across all dashboards for consistent stat displays

2. **SearchBar** (`frontend/src/components/SearchBar.jsx`)
   - Search input with integrated filter dropdowns
   - Props: placeholder, onSearch, filters
   - Dynamic filter rendering based on filters array

3. **ProfileSection** (`frontend/src/components/ProfileSection.jsx`)
   - Shared profile display for all dashboards
   - Shows user avatar, completion percentage, and all user fields
   - Calculates completion based on filled profile fields

---

## Role-Specific Dashboards

### 1. Expert Dashboard (`frontend/src/pages/ExpertDashboard.jsx`)
**For:** Industry Experts, Students, Freelancers

**Sections:**
- **Profile Section**: User profile with completion percentage
- **Project Stats**: Total/Active/Completed projects
- **Search New Work**: Find work opportunities with filters
- **Recommended Work**: AI-matched work opportunities
- **Open GD Rooms**: Group discussion rooms
- **Internship Offers**: For students only (based on expertiseLevel)
- **Volunteer Projects**: Social impact opportunities

**API Endpoints Used:**
- `GET /api/projects/my-projects` - User's projects with stats
- `GET /api/work/recommended` - Recommended work based on profile
- `GET /api/work/search` - Search work with filters
- `GET /api/gd/open-rooms` - Active group discussion rooms
- `GET /api/internships/student-recommended` - Student internships
- `GET /api/volunteer/recommended` - Volunteer opportunities

---

### 2. Startup Dashboard (`frontend/src/pages/StartupDashboard.jsx`)
**For:** Startups and Organizations

**Sections:**
- **Profile Section**: Company profile with completion
- **Funding Stats**: Total Raised/Rounds/Investors
- **Search Experts**: Find talent (experts, freelancers, developers)
- **Recommended VCs**: Matched venture capitalists
- **Send Pitch Modal**: Submit pitch deck to VCs

**API Endpoints Used:**
- `GET /api/funding/my-funding` - Funding overview and history
- `GET /api/vc/recommended` - Recommended VCs based on industry
- `POST /api/vc/send-pitch` - Send pitch to VCs
- `GET /api/users/search-experts` - Search for talent

---

### 3. VC Dashboard (`frontend/src/pages/VCDashboard.jsx`)
**For:** Venture Capitalists

**Sections:**
- **Profile Section**: VC profile with completion
- **Investment Stats**: Total Invested/Active Investments/Portfolio
- **Search Startups**: Find startups by industry/stage/location
- **Recommended Startups**: AI-matched investment opportunities
- **Portfolio Performance**: Track startup metrics and performance
- **Send Funding Modal**: Initiate funding payments

**API Endpoints Used:**
- `GET /api/investments/overview` - Investment portfolio overview
- `GET /api/startups/recommended` - Recommended startups
- `GET /api/startups/search` - Search startups with filters
- `GET /api/startups/performance` - Portfolio company performance
- `POST /api/funding/send-payment` - Send funding to startups

---

## Dashboard Routing (`frontend/src/pages/Dashboard.jsx`)
The main Dashboard component now routes users to their role-specific dashboard:
- **expert** → ExpertDashboard
- **startup** → StartupDashboard
- **vc** → VCDashboard

Includes loading state and authentication checks.

---

## Backend API Routes

### 1. Projects (`backend/src/routes/projectRoutes.js`)
- `GET /api/projects/my-projects` - Get user's projects with stats
- `POST /api/projects/create` - Create new project
- `PATCH /api/projects/:id/status` - Update project status

**Model:** `backend/src/models/Project.js`

---

### 2. Work Opportunities (`backend/src/routes/workRoutes.js`)
- `GET /api/work/search` - Search work with filters (industry, domain, skills, location)
- `GET /api/work/recommended` - Get recommended work based on user profile
- `POST /api/work/:id/apply` - Apply for work opportunity

**Model:** `backend/src/models/WorkOpportunity.js`

---

### 3. Group Discussions (`backend/src/routes/gdRoutes.js`)
- `GET /api/gd/open-rooms` - Get all open GD rooms
- `POST /api/gd/create` - Create new GD room
- `POST /api/gd/:id/join` - Join a GD room

**Model:** `backend/src/models/GDRoom.js`

---

### 4. Internships (`backend/src/routes/internshipRoutes.js`)
- `GET /api/internships/student-recommended` - Get recommended internships for students
- `POST /api/internships/:id/apply` - Apply for internship

**Model:** `backend/src/models/Internship.js`

---

### 5. Volunteer Projects (`backend/src/routes/volunteerRoutes.js`)
- `GET /api/volunteer/recommended` - Get volunteer opportunities
- `POST /api/volunteer/:id/join` - Join volunteer project

**Model:** `backend/src/models/VolunteerProject.js`

---

### 6. Funding (`backend/src/routes/fundingRoutes.js`)
- `GET /api/funding/my-funding` - Get funding overview (for startups)
- `POST /api/funding/send-payment` - Send funding payment (for VCs)
- `PATCH /api/funding/:id/status` - Accept/Reject funding (for startups)

**Model:** `backend/src/models/Funding.js`

---

### 7. Venture Capitalists (`backend/src/routes/vcRoutes.js`)
- `GET /api/vc/recommended` - Get recommended VCs (for startups)
- `POST /api/vc/send-pitch` - Send pitch to VC
- `GET /api/vc/received-pitches` - Get received pitches (for VCs)
- `PATCH /api/vc/:id/status` - Update pitch status

**Model:** `backend/src/models/Pitch.js`

---

### 8. Investments (`backend/src/routes/investmentRoutes.js`)
- `GET /api/investments/overview` - Get investment overview (for VCs)
- `GET /api/investments/portfolio` - Get portfolio details

---

### 9. Startups (`backend/src/routes/startupRoutes.js`)
- `GET /api/startups/search` - Search startups (for VCs)
- `GET /api/startups/recommended` - Get recommended startups (for VCs)
- `GET /api/startups/performance` - Get startup performance metrics
- `GET /api/users/search-experts` - Search experts/talent (for startups)

---

## Database Models Created

1. **Project** - User projects and collaborations
2. **WorkOpportunity** - Freelance/contract work listings
3. **GDRoom** - Group discussion rooms
4. **Internship** - Internship opportunities
5. **VolunteerProject** - Volunteer collaboration projects
6. **Funding** - Funding transactions between VCs and startups
7. **Pitch** - Startup pitches to VCs

---

## Authentication

All dashboard routes are **JWT-protected** using the `authenticateToken` middleware.

**How it works:**
1. User logs in → receives JWT token
2. Token stored in localStorage
3. All API requests include token in Authorization header
4. Server validates token and extracts user info
5. Routes check user role and permissions

---

## Color Scheme

**Primary Gradient:** #6366F1 → #8B5CF6 (Indigo-Purple)  
**Secondary Gradient:** #3B82F6 → #06B6D4 (Blue-Cyan)  
**Accent Gradient:** #F59E0B → #FBBF24 (Amber)  

**Light Mode:** White backgrounds  
**Dark Mode:** Gray-900 → Gray-800 gradients

---

## Next Steps for Testing

1. **Start Backend:** `cd backend && npm run dev`
2. **Start Frontend:** `cd frontend && npm run dev`
3. **Test Each Role:**
   - Sign up as **expert**, **startup**, and **vc**
   - Verify correct dashboard loads for each role
   - Test all sections within each dashboard
   - Verify API calls return data (currently empty - need seed data)

---

## Seed Data Needed

To fully test the system, you'll need to create:
1. Sample projects
2. Work opportunities
3. GD rooms
4. Internship listings
5. Volunteer projects
6. Sample funding records
7. Sample pitches

Consider creating a seed script: `backend/src/scripts/seedData.js`

---

## Features Implemented ✅

- ✅ Three distinct role-based dashboards
- ✅ Shared ProfileSection component
- ✅ Role-specific routing in main Dashboard
- ✅ All required API endpoints with JWT protection
- ✅ Database models for all entities
- ✅ Search functionality with filters
- ✅ Recommendation systems based on user profiles
- ✅ Modern UI with gradient color scheme
- ✅ Dark/Light mode support throughout
- ✅ Responsive design
- ✅ Loading states and error handling
- ✅ Modal forms for actions (Send Pitch, Send Funding)

---

## Technology Stack

**Frontend:**
- React 18
- Vite
- TailwindCSS (dark mode enabled)
- React Router
- Axios

**Backend:**
- Node.js
- Express
- MongoDB (Mongoose)
- JWT Authentication
- bcrypt

---

**Last Updated:** [Current Date]  
**Status:** Implementation Complete - Ready for Testing
