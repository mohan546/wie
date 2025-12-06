# Work Notification Feature - Testing Guide

## 🧪 Quick Test Instructions

### **Prerequisites:**
1. Backend server running on `http://localhost:5000`
2. Frontend running on `http://localhost:3000`
3. MongoDB connection active
4. At least 2 user accounts:
   - 1 Startup account
   - 1 Expert/Student/Freelancer account

---

## 📝 Test Scenario 1: Basic Notification Flow

### **Step 1: Login as Expert**
1. Navigate to `http://localhost:3000/login`
2. Login with an Expert/Student/Freelancer account
3. Go to Expert Dashboard
4. Check the notification bell (should show existing count)

### **Step 2: Login as Startup (Different Browser/Incognito)**
1. Open incognito window or different browser
2. Navigate to `http://localhost:3000/login`
3. Login with a Startup account
4. Navigate to "Offer Work" or Work Creation page

### **Step 3: Create New Work**
1. Fill out the work form:
   - **Title:** "Full Stack Developer Needed"
   - **Description:** "Build a web application with React and Node.js"
   - **Skills Required:** React, Node.js, MongoDB
   - **Budget:** $5000
   - **Due Date:** (Select future date)
   - **File URL:** (optional)
2. Click "Create Work" or "Post Work"
3. Wait for success message

### **Step 4: Verify Expert Receives Notification**

Switch back to Expert browser tab. You should see:

✅ **Instant Updates (No Refresh Needed):**
- [ ] Toast notification appears in top-right corner
  - Background: Indigo to purple gradient
  - White pulsing dot
  - Message: "New Work Posted: Full Stack Developer Needed by [Startup Name]"
  - Auto-dismiss after 5 seconds

- [ ] Notification bell count increases by 1
  - Red badge with new count

- [ ] Work appears in "All Jobs" tab
  - Card has **"🆕 NEW"** badge
  - Card has indigo border and ring effect
  - Card shows correct title, budget, due date

- [ ] Work appears in "Recommended Jobs" tab (if skills match)

- [ ] Notification appears in dropdown when clicking bell
  - Title: "New Work Posted: Full Stack Developer Needed"
  - Message: "[Startup Name] posted a new work opportunity"

---

## 🧪 Test Scenario 2: Multiple Experts

### **Setup:**
- 3 Expert accounts logged in (different browsers/devices)
- 1 Startup account

### **Test:**
1. Startup creates new work
2. **All 3 experts** should receive:
   - Toast notification
   - Updated notification bell
   - NEW badge on work card

### **Expected Result:**
✅ Every expert receives notification simultaneously
✅ All experts see the same work opportunity
✅ NEW badge appears for all experts

---

## 🧪 Test Scenario 3: UI Consistency Check

### **Verify Design System:**

1. **Toast Notification:**
   - [ ] Position: Fixed top-right
   - [ ] Background: Gradient from `#6366F1` to `#8B5CF6`
   - [ ] Text: White, Poppins font
   - [ ] Animation: Slide-in from right (300ms)
   - [ ] Auto-dismiss: 5 seconds
   - [ ] Smooth fade-out when closing

2. **NEW Badge:**
   - [ ] Text: "🆕 NEW" with emoji
   - [ ] Background: Gradient indigo-600 to purple-600
   - [ ] Shape: Rounded-full (pill shape)
   - [ ] Animation: Pulse effect
   - [ ] Position: Next to work title

3. **Work Card Highlight:**
   - [ ] Border: 2px solid indigo-500
   - [ ] Ring: 2px indigo-200 (light mode) / indigo-800 (dark mode)
   - [ ] Shadow: Enhanced on hover

4. **Button Colors:**
   - [ ] "Accept Work" button: Gradient indigo-600 to purple-600
   - [ ] Hover effect: Darker gradient + shadow
   - [ ] Border radius: 12px

---

## 🧪 Test Scenario 4: Real-Time Updates

### **Test:**
1. Expert dashboard open
2. **Do NOT refresh page**
3. Startup creates new work
4. Observe Expert dashboard

### **Expected:**
✅ Work list updates automatically
✅ New work card appears at top
✅ NEW badge visible
✅ No page refresh needed
✅ Smooth transition when card appears

---

## 🧪 Test Scenario 5: Console Verification

### **Backend Console:**
After work creation, you should see:
```
📢 Notifying X experts about new work: Full Stack Developer Needed
🔔 Notification sent to user [userId]: New Work Posted: Full Stack Developer Needed
✅ Notified X experts about new work: Full Stack Developer Needed
```

### **Frontend Console (Expert):**
```
🆕 New work posted: { workId: "...", title: "...", ... }
🆕 Work posted event received: { workId: "...", ... }
```

---

## 🧪 Test Scenario 6: Edge Cases

### **Test 1: No Experts Online**
- Create work with no experts logged in
- ✅ Work should still be created successfully
- ✅ Notifications saved to database
- ✅ When expert logs in later, notification appears in bell dropdown

### **Test 2: Expert is the Creator**
- Login as account with "expert" role
- Try to create work
- ✅ Should be blocked (only startups can create work)

### **Test 3: Multiple Works Posted Quickly**
- Startup creates 3 works in quick succession
- ✅ Experts receive 3 separate notifications
- ✅ All 3 works show NEW badge
- ✅ No duplicate notifications

### **Test 4: Dark Mode**
- Switch to dark mode
- Create work notification
- ✅ Toast visible and readable
- ✅ NEW badge visible
- ✅ Card highlight visible in dark theme

---

## 🔍 Debugging Checklist

### **If Notification Not Appearing:**

1. **Check Socket Connection:**
   - Open browser DevTools → Console
   - Look for: `✅ Socket connected: [socket-id]`
   - If not connected, check JWT token in localStorage

2. **Check Backend Logs:**
   - Look for: `📢 Notifying X experts...`
   - If 0 experts, check user roles in database

3. **Check Network Tab:**
   - Filter by "WS" (WebSocket)
   - Look for `new_work_posted` events
   - Verify payload contains correct data

4. **Check Notification Model:**
   - Query database for notifications
   - Verify `type: 'new_work_posted'` exists
   - Check `recipient` field matches expert's user ID

5. **Check Console Errors:**
   - Frontend: Any React errors?
   - Backend: Any Socket.IO errors?

---

## 📊 Performance Check

### **Load Test:**
- 10 experts logged in
- 1 startup creates work
- Monitor:
  - [ ] All 10 experts receive notification within 1 second
  - [ ] Backend CPU usage remains < 50%
  - [ ] No memory leaks
  - [ ] Socket connections stable

---

## ✅ Feature Complete Checklist

- [ ] Toast notification appears instantly
- [ ] Notification sound plays
- [ ] Notification bell count updates
- [ ] Work appears in All Jobs tab
- [ ] NEW badge displays correctly
- [ ] Work card has highlighted border
- [ ] No page refresh needed
- [ ] Works in dark mode
- [ ] Responsive on mobile
- [ ] All console logs correct
- [ ] Database notifications created
- [ ] Socket events delivered
- [ ] UI matches design system
- [ ] Animations smooth
- [ ] Toast auto-dismisses

---

## 🎓 Manual Test Commands

### **Database Query (MongoDB Shell):**
```javascript
// Check notifications
db.notifications.find({ type: 'new_work_posted' }).pretty()

// Count notifications
db.notifications.countDocuments({ type: 'new_work_posted' })

// Find work by ID
db.works.findOne({ _id: ObjectId('...') })
```

### **Browser Console:**
```javascript
// Check socket connection
localStorage.getItem('token')

// Listen to work posted event
window.addEventListener('workPosted', (e) => console.log('Work posted:', e.detail))

// Check notifications in context
// (This requires React DevTools to inspect SocketContext)
```

---

## 📸 Visual Verification

### **Screenshots to Capture:**
1. Toast notification appearing
2. NEW badge on work card
3. Highlighted work card border
4. Notification bell with count
5. Notification dropdown showing work notification
6. Expert dashboard with new work
7. Dark mode version of all above

---

## 🚀 Ready for Production

If all tests pass:
- ✅ Feature is production-ready
- ✅ Merge to main branch
- ✅ Deploy backend first
- ✅ Then deploy frontend
- ✅ Monitor logs for first 24 hours
- ✅ Gather user feedback

---

**Happy Testing! 🎉**
