# 🎓 UniClub - University Club Management System

A comprehensive mobile and web application for managing university clubs, events, attendance, budgets, and member engagement.

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Contributing](#contributing)

---

## ✨ Features

### 🏛️ Core Features
- **Multi-Club Support**: Students can join and manage multiple clubs
- **Role-Based Access Control**: SuperAdmin, Admin, Chairperson, Faculty, Club Core Team, Executives, Members
- **Email Verification**: College email (@jnu.ac.in) verification system
- **Self-Hosted Backend**: Universities can host their own backend server

### 👥 Member Management
- Add/remove members with specific roles
- Join request workflow with approval system
- Core team, old core team, and mentor tracking
- Role assignments: President, Vice President, Secretary, Treasurer, Executives, etc.

### 📅 Event System
- Create, edit, and schedule events
- Multi-level approval workflow (Faculty → Dean → Chairperson)
- Event registration with capacity limits
- Event lifecycle: Draft → Approval → Conduct → Report → Archive
- QR code generation for each event

### ✅ Attendance System
- **QR-Based Check-in**: Scan QR code to mark attendance
- **Manual Attendance**: Organizers can mark attendance manually
- Duplicate scan prevention with device ID tracking
- Location tracking (optional)
- Attendance history and analytics

### 💰 Budget & Fund Tracking
- Record incomes (sponsorships, donations) and expenses
- Transaction approval workflow
- Balance tracking per event or semester
- SQL transactions ensure data consistency
- Auto-calculation of available balance

### 📢 Announcements Feed
- Club-wide announcements with optional attachments
- Pinned announcements for urgent updates
- Filter by date, club, or category
- Target specific audiences (all/members/core team)

### 🏆 Leaderboard & Gamification
- Points for attending, organizing, or volunteering
- User rankings with SQL window functions
- Club-level and university-wide leaderboards
- Achievement tracking
- Volunteer streaks and weekly top contributors

### 📊 Analytics Dashboard
- Event turnout statistics
- Budget summaries
- Top participant rankings
- Club performance metrics
- Compliance scoring (inactive clubs flagged)

### 🔔 Notifications
- Push notifications for new events and announcements
- Email notifications for important updates
- FCM (Firebase Cloud Messaging) integration

### 🔐 Security & Approval Systems
- Club proposal approval by committee
- Event approval from faculty and dean
- Transaction approval workflow
- Password reset with token expiry
- Audit logging for all critical actions

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js with Express.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT (JSON Web Tokens)
- **Email**: Nodemailer with SMTP
- **QR Codes**: qrcode library
- **Validation**: express-validator
- **Security**: helmet, bcryptjs, rate limiting

### Android App
- **Language**: Kotlin
- **UI**: Jetpack Compose
- **Architecture**: MVVM (Model-View-ViewModel)
- **Dependency Injection**: Hilt
- **Networking**: Retrofit + OkHttp
- **Serialization**: Kotlinx Serialization
- **Local Storage**: DataStore Preferences
- **Image Loading**: Coil
- **QR Scanner**: ML Kit Barcode Scanning
- **Camera**: CameraX

### Admin Portal (To be implemented)
- React.js
- Material-UI
- Recharts for analytics
- Axios for API calls

---

## � Project Structure

```
UniClub/
├── backend/                      # Node.js API Server
│   ├── src/
│   │   ├── controllers/          # Business logic (auth, clubs, events, etc.)
│   │   ├── routes/               # API route definitions
│   │   ├── middleware/           # Auth, validation, error handling
│   │   ├── utils/                # Email, helpers
│   │   └── config/               # Database, logger configuration
│   ├── database/
│   │   └── schema.sql            # PostgreSQL schema with triggers
│   ├── .env.example              # Environment template
│   └── package.json
│
├── admin-portal/                 # React Admin Dashboard
│   ├── src/
│   │   ├── api/                  # Axios API client
│   │   ├── pages/                # Dashboard, clubs, events, analytics
│   │   ├── App.jsx               # Main app with routing
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── app/                          # Android Application
│   └── src/main/
│       ├── java/alaotach/uniclub/
│       │   ├── data/             # Models, API service, repository
│       │   ├── di/               # Hilt dependency injection
│       │   └── ui/               # Compose screens (auth, clubs, events, QR, etc.)
│       ├── res/                  # Resources (layouts, strings, themes)
│       └── AndroidManifest.xml
│
├── DEPLOYMENT.md                 # Complete deployment guide
└── README.md                     # This file
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL (via Supabase)
- Android Studio (for mobile app)
- Git

### 1. Database Setup (Supabase)

1. Create a Supabase account at https://supabase.com
2. Create a new project
3. Go to SQL Editor and run the schema from `backend/database/schema.sql`
4. Note down your Supabase URL and service key

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env and configure:
# - SUPABASE_URL
# - SUPABASE_ANON_KEY
# - SUPABASE_SERVICE_KEY
# - JWT_SECRET
# - SMTP credentials
# - UNIVERSITY_NAME and EMAIL_DOMAIN

# Run the server
npm run dev

# Server will start on http://localhost:3000
```

### 3. Android App Setup

1. Open Android Studio
2. Open the project directory
3. Wait for Gradle sync to complete
4. Update the backend URL in `app/src/main/java/alaotach/uniclub/di/AppModule.kt`:
   ```kotlin
   .baseUrl("http://your-backend-url:3000/api/v1/")
   ```
5. Build and run the app on an emulator or device

### 4. Firebase Setup (for Push Notifications)

1. Create a Firebase project
2. Add Android app to Firebase project
3. Download `google-services.json` and place in `app/` directory
4. Update FCM credentials in backend `.env`

---

## 📚 API Documentation

### Authentication

#### Register
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "student@jnu.ac.in",
  "password": "SecurePass123",
  "full_name": "John Doe",
  "roll_number": "2024CS001",
  "batch_year": 2024,
  "department": "Computer Science",
  "cgpa": 8.5
}
```

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "student@jnu.ac.in",
  "password": "SecurePass123"
}
```

### Clubs

#### Get All Clubs
```http
GET /api/v1/clubs?category=Technical&is_active=true
Authorization: Bearer <token>
```

#### Join Club
```http
POST /api/v1/clubs/{clubId}/join
Authorization: Bearer <token>
Content-Type: application/json

{
  "message": "I'm interested in joining this club"
}
```

### Events

#### Get All Events
```http
GET /api/v1/events?upcoming=true&club_id={clubId}
Authorization: Bearer <token>
```

#### Register for Event
```http
POST /api/v1/events/{eventId}/register
Authorization: Bearer <token>
```

#### Mark Attendance via QR
```http
POST /api/v1/attendance/qr-scan
Authorization: Bearer <token>
Content-Type: application/json

{
  "qr_code_data": "unique-event-qr-code",
  "device_id": "device-identifier"
}
```

### Leaderboard

#### Get User Leaderboard
```http
GET /api/v1/leaderboard/users?club_id={clubId}&limit=50
Authorization: Bearer <token>
```

For complete API documentation, see the controller files in `backend/src/controllers/`

---

## 🗄️ Database Schema

The database includes the following main tables:

### Core Tables
- `users` - User accounts with college email verification
- `roles` - Role definitions (President, Core, Member, etc.)
- `permissions` - Granular permissions
- `role_permissions` - Role-permission mapping

### Club Tables
- `clubs` - Club information
- `club_members` - Club membership with roles
- `club_proposals` - New club approval workflow
- `club_join_requests` - Join request management
- `faculty_coordinators` - Faculty assigned to clubs

### Event Tables
- `events` - Event details with QR codes
- `event_approvals` - Multi-level approval workflow
- `event_registrations` - User event registrations
- `event_reports` - Post-event reports
- `event_media` - Event photos/videos

### Engagement Tables
- `attendance` - QR-based and manual attendance
- `announcements` - Club announcements
- `transactions` - Budget tracking
- `club_budgets` - Budget summaries per year
- `user_points` - Gamification points
- `achievements` - User achievements

### System Tables
- `notifications` - User notifications
- `fcm_tokens` - Push notification tokens
- `audit_logs` - System audit trail
- `email_verification_tokens` - Email verification
- `password_reset_tokens` - Password reset

See `backend/database/schema.sql` for the complete schema with triggers, views, and constraints.

---

## 🎯 Key Features Implementation

### QR-Based Attendance
1. Event organizer creates event → QR code generated
2. QR code displayed in event details
3. Attendees scan QR code using app camera
4. Backend validates QR code, checks registration
5. Attendance marked with timestamp and device ID
6. Duplicate scans prevented
7. Points awarded to user

### Event Approval Workflow
1. Club organizer creates event (draft status)
2. Submits for approval with faculty & dean IDs
3. Faculty coordinator approves/rejects
4. Dean approves/rejects
5. All approvals required → Event status: approved
6. Any rejection → Event back to draft
7. Approved events visible to all users

### Budget Management
1. Club treasurer creates transaction (income/expense)
2. Transaction status: pending
3. Faculty/admin approves transaction
4. On approval, trigger updates club_budgets table
5. Current balance auto-calculated
6. Transaction history maintained

### Leaderboard Calculation
```sql
-- User leaderboard with rank
SELECT 
  user_id,
  full_name,
  SUM(points) as total_points,
  RANK() OVER (ORDER BY SUM(points) DESC) as rank
FROM user_points
GROUP BY user_id, full_name
```

---

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ College email domain verification
- ✅ Password hashing with bcrypt
- ✅ Rate limiting on API endpoints
- ✅ SQL injection protection (parameterized queries)
- ✅ XSS protection with helmet
- ✅ CORS configuration
- ✅ Token expiration and refresh
- ✅ Audit logging for critical actions

---

## 📱 Android App Features

### Implemented
- ✅ MVVM Architecture
- ✅ Jetpack Compose UI
- ✅ Hilt Dependency Injection
- ✅ Retrofit for API calls
- ✅ DataStore for local storage
- ✅ Repository pattern

### To Be Implemented
- 🔲 Login/Register screens
- 🔲 Club browsing and joining
- 🔲 Event listing and registration
- 🔲 QR code scanner
- 🔲 Attendance marking
- 🔲 Announcements feed
- 🔲 Leaderboard display
- 🔲 Profile management
- 🔲 Push notifications
- 🔲 Offline support with Room

---

## 🌐 Admin Web Portal (Planned)

Features to be implemented:
- Dashboard with analytics
- User management
- Club approval system
- Event oversight
- Transaction approvals
- Reports generation
- System configuration

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👥 Team

Created for university club management with ❤️

---

## 📞 Support

For support, email: support@uniclub.com or create an issue in the repository.

---

## 🗺️ Roadmap

- [x] Backend API development
- [x] Database schema design
- [x] Authentication system
- [x] Club management APIs
- [x] Event management APIs
- [x] QR-based attendance
- [x] Budget tracking
- [x] Leaderboard system
- [x] Android app architecture
- [ ] Complete Android UI implementation
- [ ] Admin web portal
- [ ] Push notifications
- [ ] Real-time features with WebSockets
- [ ] Analytics and reporting
- [ ] Mobile app release

---

## 🙏 Acknowledgments

- Supabase for excellent PostgreSQL hosting
- Express.js for robust backend framework
- Jetpack Compose for modern Android UI
- All open-source contributors

---

**Made with ☕ and 💻**
