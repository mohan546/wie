# 🎨 CollabSphere UI/UX Guide

## Color Palette

### Primary Colors
```
🔵 Primary Blue:    #004AAD  ━━━━━━━━━━  Main brand, buttons, links
🔷 Secondary Blue:  #00A0E4  ━━━━━━━━━━  Accents, hover states
🟡 Accent Yellow:   #FFC235  ━━━━━━━━━━  Highlights, CTAs, tags
⬜ Background:      #F4F7FA  ━━━━━━━━━━  Page background
⬛ Text:            #1A1A1A  ━━━━━━━━━━  Primary text
```

### Usage Guidelines
- **Primary (#004AAD)**: Main buttons, headers, role indicators
- **Secondary (#00A0E4)**: Hover states, secondary actions, chips
- **Accent (#FFC235)**: Call-to-action, skill tags, important highlights
- **Background (#F4F7FA)**: Page backgrounds, subtle contrast
- **Text (#1A1A1A)**: All body text, headings

## Typography

### Font Family
```
Primary:   Poppins (headings, UI)
Secondary: Inter (body text)
Fallback:  Sans-serif
```

### Font Weights
- Light: 300
- Regular: 400
- Medium: 500
- Semibold: 600
- Bold: 700

### Scale
```
4xl:  text-4xl  (36px) - Page titles
3xl:  text-3xl  (30px) - Section headers
2xl:  text-2xl  (24px) - Card titles
xl:   text-xl   (20px) - Subheadings
lg:   text-lg   (18px) - Important text
base: text-base (16px) - Body text
sm:   text-sm   (14px) - Helper text
xs:   text-xs   (12px) - Captions
```

## Component Styles

### Buttons

#### Primary Button
```css
Background: #004AAD
Color: White
Padding: 12px 24px
Radius: 14px
Hover: #003785 + shadow-lg
```
**Usage:** Main actions (Login, Create Account, Submit)

#### Secondary Button
```css
Background: #00A0E4
Color: White
Padding: 12px 24px
Radius: 14px
Hover: #0088c7 + shadow-lg
```
**Usage:** Alternative actions

#### Accent Button
```css
Background: #FFC235
Color: #1A1A1A
Padding: 12px 24px
Radius: 14px
Hover: #f5b620 + shadow-lg
```
**Usage:** Sign up, special actions

### Cards

```css
Background: White
Border Radius: 20px
Padding: 32px
Shadow: 0 10px 25px rgba(0,0,0,0.1)
Hover: shadow-2xl
```

**Usage:** Content containers, forms, feature cards

### Input Fields

```css
Border: 1px solid #D1D5DB
Radius: 10px
Padding: 12px 16px
Focus: 2px ring #004AAD
```

**States:**
- Default: Gray border
- Focus: Blue ring
- Error: Red border + red ring
- Disabled: Gray background, cursor-not-allowed

## Page Layouts

### Landing Page (`/`)

```
┌─────────────────────────────────────────┐
│  Header                                 │
│  [Logo] CollabSphere                    │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│         About CollabSphere Card         │
│  [Large centered description]           │
│  [Feature icons with text]              │
└─────────────────────────────────────────┘

┌──────────────────┬──────────────────────┐
│   Login Card     │   Signup Card        │
│   [Icon]         │   [Icon]             │
│   Description    │   Description        │
│   [Button]       │   [Button]           │
└──────────────────┴──────────────────────┘

┌─────────────────────────────────────────┐
│         Features Grid (3 cols)          │
│  👨‍💼     🏢      💼                      │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Footer                                 │
│  Component Showcase Link | Copyright    │
└─────────────────────────────────────────┘
```

### Login Page (`/login`)

```
┌─────────────────────────────────────────┐
│         [Logo] CollabSphere             │
│         Welcome Back!                   │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Login Card                             │
│  ┌───────────────────────────────────┐  │
│  │  Role Selector (3 cards)          │  │
│  │  [ Expert ] [ Startup ] [ VC ]    │  │
│  └───────────────────────────────────┘  │
│                                         │
│  Email: [___________________]           │
│  Password: [_______________] [👁]       │
│                                         │
│  [Forgot Password?]                     │
│                                         │
│  [        Login Button        ]         │
│                                         │
│  Don't have account? Sign Up            │
└─────────────────────────────────────────┘
```

### Signup Page (`/signup`)

```
┌─────────────────────────────────────────┐
│         [Logo] CollabSphere             │
│         Create Your Account             │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Signup Card                            │
│  ┌───────────────────────────────────┐  │
│  │  Role Selector (3 cards)          │  │
│  └───────────────────────────────────┘  │
│                                         │
│  Username: [___________________]        │
│  Email: [______________________]        │
│  Password: [___________________]        │
│  Confirm: [____________________]        │
│                                         │
│  ─── Additional Information ───         │
│                                         │
│  [Role-specific fields appear here]     │
│  - Dropdowns                            │
│  - Multi-selects with chips             │
│  - Tag inputs                           │
│                                         │
│  [     Create Account Button   ]        │
│                                         │
│  Already have account? Login            │
└─────────────────────────────────────────┘
```

### Dashboard (`/dashboard`)

```
┌─────────────────────────────────────────┐
│  [Logo] CollabSphere      [Logout]      │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Welcome Card                           │
│  Welcome, Username! 👋                  │
│  Role: Industry Expert                  │
│  Email: user@example.com                │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Your Profile                           │
│  Industry Type: Technology              │
│  Domains: [Web Dev] [AI/ML]             │
│  Skills: [JS] [React] [Node]            │
│  Expertise: Advanced                    │
│  Tools: [VSCode] [Git] [Docker]         │
└─────────────────────────────────────────┘
```

## Interactive Elements

### Role Selector Cards

**Default State:**
```
┌─────────────────────┐
│  👨‍💼               │
│  Industry Expert    │
│  Description        │
│  Border: Gray       │
└─────────────────────┘
```

**Selected State:**
```
┌═════════════════════┐
║  👨‍💼               ║
║  Industry Expert    ║
║  Description        ║
║  Border: Blue       ║
║  Background: Blue   ║
║  Scale: 1.05        ║
└═════════════════════┘
```

### Multi-Select Dropdown

**Closed:**
```
┌──────────────────────────────┬─┐
│ Select options...            │▼│
└──────────────────────────────┴─┘
```

**Open with selections:**
```
┌──────────────────────────────┬─┐
│ [Web Dev ×] [AI/ML ×]        │▲│
└──────────────────────────────┴─┘
┌──────────────────────────────┐
│ ☑ Web Development            │
│ ☑ AI/ML                      │
│ ☐ Data Science               │
│ ☐ Mobile Development         │
└──────────────────────────────┘
```

### Tag Input

```
┌────────────────────────────────┐
│ [JS ×] [React ×] [Node ×] |    │
└────────────────────────────────┘
Press Enter or comma to add tags
```

## Responsive Breakpoints

```
Mobile:   < 768px   (1 column)
Tablet:   768px+    (2 columns)
Desktop:  1024px+   (3 columns)
Large:    1280px+   (Full width)
```

### Mobile Adaptations
- Stack role cards vertically
- Full-width buttons
- Reduced padding
- Smaller font sizes
- Hamburger menu (if needed)

## Animation & Transitions

### Hover Effects
- Buttons: `scale(1.02)` + `shadow-lg`
- Cards: `translateY(-4px)` + `shadow-2xl`
- Links: `color change` (300ms)

### Loading States
- Spinner: Rotating border (1s infinite)
- Button: Disabled + "Loading..." text
- Page: Centered spinner with backdrop

### Form Validation
- Error: Shake animation + red border
- Success: Green checkmark fade-in

## Accessibility

### Colors
- ✅ WCAG AA contrast ratios
- ✅ Focus indicators (2px ring)
- ✅ Error states clearly marked

### Forms
- ✅ Labels for all inputs
- ✅ Required field indicators
- ✅ Error messages
- ✅ Keyboard navigation

### Interactive Elements
- ✅ Focus visible
- ✅ Hover states
- ✅ Active states
- ✅ Disabled states

## Icon Usage

### Page Icons
- 👨‍💼 - Expert/Individual
- 🏢 - Startup/Organization
- 💼 - Venture Capitalist
- 🤝 - Collaboration
- 💡 - Innovation
- 🚀 - Growth

### UI Icons
- 👁 - Show/hide password
- ✕ - Remove/close
- ✓ - Success
- ▼ - Dropdown
- ← - Back

## Best Practices

### Do's ✅
- Use consistent spacing (4px grid)
- Apply hover states to clickables
- Show loading indicators
- Provide feedback on actions
- Use semantic HTML
- Test on mobile devices

### Don'ts ❌
- Mix different button styles
- Use too many colors
- Skip loading states
- Ignore error handling
- Forget focus states
- Hard-code values

## Component States

### Button States
```
Default:  bg-[#004AAD] cursor-pointer
Hover:    bg-[#003785] shadow-lg
Active:   bg-[#002a5f] scale-95
Disabled: opacity-50 cursor-not-allowed
Loading:  opacity-75 + spinner
```

### Input States
```
Default:  border-gray-300
Focus:    ring-2 ring-[#004AAD]
Error:    border-red-500 ring-red-500
Success:  border-green-500
Disabled: bg-gray-100 cursor-not-allowed
```

---

**This UI guide ensures consistent, professional design across CollabSphere!**
