# 🏠 Haven Maintenance Tracker

A full-stack web application for residential societies to manage maintenance complaints. Residents can raise and track complaints, while admins manage them through a streamlined workflow with priority assignment, overdue tracking, and a notice board.

## ✨ Features

### Resident Portal
- Register/Login with email and password
- Raise complaints with category, description, and optional photo
- Track complaint status and view update history
- View society notice board

### Admin Portal
- Dashboard with complaint statistics and overdue tracking
- Filter and manage all complaints by category, status, priority, and date
- Overdue complaints automatically surface to the top of the list
- Update complaint status (Open → In Progress → Resolved) with notes
- Post notices (mark important ones to pin them at the top)
- Configure overdue threshold (number of days before a complaint is flagged)

### Technical Highlights
- JWT-based authentication with role-based access control
- Complaint status history with timestamps and actor tracking
- Photo upload support for complaints
- Email notifications (optional, via Resend)
- Glassmorphism UI design with smooth animations

## 🏛️ System Design & Architecture

### Architecture Pattern
The application follows a standard **Client-Server Architecture** with a separation of concerns:
- **Frontend (Client)**: A Single Page Application (SPA) built with React. Handles UI rendering, state management, and client-side routing.
- **Backend (Server)**: A RESTful API built with Express.js. Handles business logic, authentication, and database interactions.
- **Database**: SQLite database managed via Prisma ORM for relational data modeling and type-safe queries.

### System Design Write-Up

**1. Complaint History Model**
To maintain a strict audit trail, the system uses an append-only `ComplaintHistory` table alongside the main `Complaint` table. Whenever an admin updates a complaint's status or priority, the `PATCH /api/complaints/:id` endpoint wraps the update and the history creation in a Prisma database transaction. This ensures that the complaint's current state and its historical record are never out of sync. The history model captures the `oldStatus`, `newStatus`, the admin's `note`, the timestamp, and the `changedById` (the admin actor). This design allows residents to see exactly when and why their complaint was updated, preventing disputes and providing full transparency.

**2. Overdue Detection**
Overdue detection is handled dynamically rather than via a cron job, ensuring real-time accuracy and zero background processing overhead. The system uses a generic `Setting` table (key-value store) to allow admins to configure an `overdue_threshold_days` value. When the admin fetches the complaints list or the dashboard, the backend calculates the threshold date (`current_date - threshold_days`) and appends an `isOverdue` boolean to any complaint that remains open (status not `RESOLVED`) and was created before that date. Overdue complaints are automatically hoisted to the top of the frontend lists using client-side sorting logic, giving admins immediate visibility into SLA breaches.

**3. Photo Handling**
For simplicity and zero-cost self-hosting, photo uploads are handled locally using `multer`. When a resident raises a complaint, the frontend sends a `multipart/form-data` request containing the text payload and the image file. The backend middleware validates the file size (capped at 5MB) and type (JPEG, PNG, WebP), then saves the image to a local `/uploads` directory with a unique timestamped filename. The relative URL (e.g., `/uploads/12345.jpg`) is saved in the database `photoUrl` field. Express is configured to serve the `/uploads` directory statically, allowing the frontend to render the image directly. For scale, the `multer` middleware can be easily swapped out for an S3-compatible storage provider.

**4. Notification Flow**
The notification system is decoupled from the main request lifecycle to prevent slow third-party API calls from blocking the user experience. Email notifications are dispatched using the **Resend API**. Two specific triggers exist:
1. **Status Changes**: When an admin updates a complaint, the service fetches the resident's email and dispatches a notification detailing the old status, new status, and admin note.
2. **Important Notices**: When an admin publishes a notice with `isImportant = true`, the backend fetches all resident emails and dispatches a broadcast email.
To handle failures gracefully, the email service function wraps the Resend API call in a try-catch block and logs errors without failing the parent HTTP request.

## 🗄️ Database Schema (ERD)

The database consists of 5 core entities. Below is the Entity-Relationship breakdown:

```mermaid
erDiagram
    User ||--o{ Complaint : creates
    User ||--o{ Notice : posts
    User ||--o{ ComplaintHistory : records
    Complaint ||--o{ ComplaintHistory : tracks

    User {
        Int id PK
        String name
        String email
        String password
        String flatNumber
        String role "ADMIN or RESIDENT"
    }

    Complaint {
        Int id PK
        String category
        String description
        String status "OPEN, IN_PROGRESS, RESOLVED"
        String priority "LOW, MEDIUM, HIGH"
        String photoUrl "Optional"
        DateTime createdAt
        DateTime updatedAt
        Int userId FK
    }

    ComplaintHistory {
        Int id PK
        String oldStatus
        String newStatus
        String note "Optional"
        DateTime createdAt
        Int complaintId FK
        Int changedById FK
    }

    Notice {
        Int id PK
        String title
        String content
        Boolean isImportant
        DateTime createdAt
        Int createdById FK
    }

    Setting {
        String key PK
        String value
    }
```

- **User**: Represents both Admins and Residents.
- **Complaint**: The core entity tracking a maintenance issue.
- **ComplaintHistory**: An append-only audit log tracking every status change, who made it, and any notes left by the admin.
- **Notice**: Announcements posted by admins.
- **Setting**: A generic key-value store for system configurations (e.g., `overdue_threshold_days`).

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Vanilla CSS |
| Backend | Node.js, Express.js |
| Database | SQLite (via Prisma ORM) |
| Auth | JWT (JSON Web Tokens) |
| File Upload | Multer (local storage) |
| Email | Resend (optional) |

## 🚀 Getting Started

### Prerequisites
- Node.js v18+ installed
- npm v9+ installed

### 1. Backend Setup
```bash
cd backend
npm install
npx prisma db push
npx prisma db seed
npm run dev
```
The backend will start on **http://localhost:5000**

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on **http://localhost:3000**

### 3. Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@society.com | admin123 |
| Resident | rahul@resident.com | resident123 |
| Resident | priya@resident.com | resident123 |

## 📁 Project Structure

```
Society Maintenance Tracker/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.js             # Seed data
│   ├── src/
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT auth + role guard
│   │   │   └── upload.js       # Multer photo upload
│   │   ├── routes/
│   │   │   ├── auth.js         # Register, Login, Me
│   │   │   ├── complaints.js   # CRUD + filtering + history
│   │   │   ├── notices.js      # List + create notices
│   │   │   ├── dashboard.js    # Admin statistics
│   │   │   └── settings.js     # Overdue threshold config
│   │   ├── services/
│   │   │   └── email.js        # Optional Resend integration
│   │   └── index.js            # Express server entry
│   ├── .env                    # Environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/
│   │   │   ├── admin/          # Admin portal pages
│   │   │   └── resident/       # Resident portal pages
│   │   ├── context/            # Auth state management
│   │   ├── services/           # API client
│   │   ├── index.css           # Glassmorphism design system
│   │   └── App.jsx             # Router + layout
│   ├── index.html
│   └── vite.config.js          # Dev server + API proxy
└── README.md
```

## 📡 API Endpoints

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/auth/register` | No | — | Register new resident |
| POST | `/api/auth/login` | No | — | Login |
| GET | `/api/auth/me` | Yes | Any | Get current user |
| POST | `/api/complaints` | Yes | Resident | Create complaint |
| GET | `/api/complaints` | Yes | Any | List complaints (scoped by role) |
| GET | `/api/complaints/:id` | Yes | Any | Complaint detail + history |
| PATCH | `/api/complaints/:id` | Yes | Admin | Update status/priority |
| GET | `/api/notices` | Yes | Any | List notices |
| POST | `/api/notices` | Yes | Admin | Create notice |
| GET | `/api/dashboard` | Yes | Admin | Dashboard statistics |
| GET | `/api/settings` | Yes | Admin | Get system settings |
| PATCH | `/api/settings` | Yes | Admin | Update settings |

## ⚙️ Environment Variables

Create a `.env` file in the `backend/` directory:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
PORT=5000
RESEND_API_KEY=""           # Optional: add Resend API key for email
RESEND_FROM_EMAIL="onboarding@resend.dev"
```

## 📝 License
MIT
