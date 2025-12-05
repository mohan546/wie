# CollabSphere - Quick Start Guide

## 🚀 Servers Running

### Backend
- **URL:** http://localhost:5000
- **Status:** ✅ Running
- **Database:** ✅ MongoDB Connected

### Frontend
- **URL:** http://localhost:3000
- **Status:** ✅ Running

---

## 🧪 Testing the Role-Based Dashboard System

### Step 1: Create Test Accounts

Open http://localhost:3000 and create three accounts with different roles:

#### Account 1: Expert/Student
```
Username: john_expert
Email: john@expert.com
Password: password123
Role: expert
Industry Type: Technology
Domains: Web Development, Mobile Apps
Skills: React, Node.js, Python
Expertise Level: student
Tools: VS Code, Git
```

#### Account 2: Startup
```
Username: techstart_co
Email: founder@techstart.com
Password: password123
Role: startup
Industry Related: Technology
Domains: SaaS, AI
Company Size: 15
```

#### Account 3: Venture Capitalist
```
Username: vc_capital
Email: investor@vc.com
Password: password123
Role: vc
Investment Sectors: Technology, Healthcare
Investment Experience: 10
```

---

### Step 2: Test Each Dashboard

#### Expert Dashboard Features:
1. **Profile Section** - View completion percentage
2. **Project Stats** - Shows Total/Active/Completed projects (will be 0 initially)
3. **Search New Work** - Search for opportunities with filters
4. **Recommended Work** - See matched work based on your skills
5. **Open GD Rooms** - Group discussion rooms
6. **Internship Offers** (students only) - Available internships
7. **Volunteer Projects** - Social impact opportunities

**Test Actions:**
- Click "Apply" on work opportunities
- Join GD rooms
- Apply for internships (if student)
- Join volunteer projects

---

#### Startup Dashboard Features:
1. **Profile Section** - View company profile
2. **Funding Stats** - Total Raised/Rounds/Investors
3. **Search Experts** - Find talent with filters
4. **Recommended VCs** - Matched investors
5. **Send Pitch** - Submit pitch deck to VCs

**Test Actions:**
- Search for experts by skills/domain
- Click "Send Pitch" to open modal
- Fill pitch form (Pitch Deck URL, Amount, Description)
- View recommended VCs

---

#### VC Dashboard Features:
1. **Profile Section** - View investor profile
2. **Investment Stats** - Total Invested/Active/Portfolio
3. **Search Startups** - Find startups by filters
4. **Recommended Startups** - Matched investment opportunities
5. **Portfolio Performance** - Track startup metrics
6. **Send Funding** - Initiate funding payments

**Test Actions:**
- Search for startups
- Click "Send Funding" to open modal
- Fill funding form (Startup ID, Amount, Terms)
- View startup performance metrics

---

## 📊 Current Data Status

**Note:** The database is currently empty. All dashboards will show empty states or placeholder data.

### To see actual data, you need to:

1. **Create Projects** (for experts)
2. **Post Work Opportunities** (for startups)
3. **Create GD Rooms** (any user)
4. **Post Internships** (for companies)
5. **Create Volunteer Projects** (any user)
6. **Send Pitches** (for startups)
7. **Send Funding** (for VCs)

---

## 🔧 API Endpoints Available

### Expert Endpoints:
- `GET /api/projects/my-projects`
- `GET /api/work/recommended`
- `GET /api/work/search?searchTerm=&skills=&domain=&location=`
- `GET /api/gd/open-rooms`
- `GET /api/internships/student-recommended`
- `GET /api/volunteer/recommended`
- `POST /api/work/:id/apply`
- `POST /api/gd/:id/join`

### Startup Endpoints:
- `GET /api/funding/my-funding`
- `GET /api/vc/recommended`
- `GET /api/users/search-experts?searchTerm=&skills=&domain=&experience=`
- `POST /api/vc/send-pitch`

### VC Endpoints:
- `GET /api/investments/overview`
- `GET /api/startups/recommended`
- `GET /api/startups/search?searchTerm=&industry=&stage=&location=`
- `GET /api/startups/performance`
- `POST /api/funding/send-payment`

All endpoints require JWT authentication via Bearer token.

---

## 🎨 UI Features

### Theme Toggle
- Click the sun/moon icon in the header to switch between light/dark mode
- Theme persists across page navigation
- Stored in localStorage

### Color Scheme
- **Primary:** Indigo-Purple gradient (#6366F1 → #8B5CF6)
- **Secondary:** Blue-Cyan gradient (#3B82F6 → #06B6D4)
- **Accent:** Amber gradient (#F59E0B → #FBBF24)
- **Light Mode:** White backgrounds
- **Dark Mode:** Dark gradient backgrounds

### Responsive Design
- Mobile-friendly layouts
- Responsive grid systems
- Adaptive navigation

---

## 🐛 Known Issues / Limitations

1. **Empty Data:** Database is empty - need to create seed data or manually add records
2. **Mock Performance Data:** Startup performance metrics are currently mocked
3. **No File Upload:** Pitch deck URLs and resumes are text fields (need file upload implementation)
4. **No Real-Time Updates:** Dashboard data doesn't auto-refresh (need to reload page)
5. **No Pagination:** All lists are limited (e.g., 6-20 items max)
6. **No Image Uploads:** User avatars are gradient circles with initials

---

## 🔐 Authentication Flow

1. User signs up with role selection
2. JWT token generated (7-day expiry)
3. Token stored in localStorage
4. All API requests include Authorization header: `Bearer <token>`
5. Dashboard.jsx routes to role-specific dashboard
6. Each dashboard makes authenticated API calls
7. Logout clears token and redirects to landing page

---

## 📝 Next Development Steps

1. **Create Seed Data Script** - Populate database with sample data
2. **Implement File Uploads** - For pitch decks, resumes, profile pictures
3. **Add Real-Time Updates** - WebSockets for live notifications
4. **Implement Pagination** - For large lists
5. **Add Search Filters** - Advanced filtering and sorting
6. **Create Admin Dashboard** - Platform management
7. **Add Messaging System** - Direct messaging between users
8. **Implement Notifications** - Email and in-app notifications
9. **Add Analytics** - Track user engagement and platform metrics
10. **Enhanced Profile Editing** - Allow users to update profiles

---

## 🎯 Quick Test Checklist

- [ ] Sign up as expert
- [ ] Verify Expert Dashboard loads
- [ ] Check profile completion percentage
- [ ] Test dark/light mode toggle
- [ ] Logout and sign up as startup
- [ ] Verify Startup Dashboard loads
- [ ] Test Send Pitch modal
- [ ] Logout and sign up as VC
- [ ] Verify VC Dashboard loads
- [ ] Test Send Funding modal
- [ ] Check theme persistence across dashboards
- [ ] Verify responsive design on mobile

---

**Status:** ✅ System Ready for Testing  
**Last Updated:** [Current Date]
