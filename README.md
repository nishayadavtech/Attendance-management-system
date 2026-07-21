# Attendance Management System (MERN)

A full-stack, responsive Attendance Management System that tracks employee attendance using real-time browser location (GPS coordinates) and webcam selfie verification. Built as a high-fidelity MERN stack application, it features robust Role-Based Access Control (RBAC), overtime request workflows, and audit/reports controls.

---

## 🌟 Key Features Implemented

1. **Authentication & Role-Based Access Control (RBAC):**
   - Secure login and signup with JWT token verification.
   - Three distinct user roles: **Employee**, **Manager**, and **Admin**.
   - Persistent login state via localStorage synchronization in Redux actions.
2. **Webcam Selfie Verification (Punch In / Punch Out):**
   - Punch-in requires a live webcam capture (no manual file uploads allowed).
   - Utilizes the HTML5 media stream API and draws frames directly to a canvas.
   - Restricts double punch-ins: users must complete and punch-out of their active shift before beginning a new one.
3. **GPS Location & Geofencing Perimeter:**
   - Real-time GPS coordinate acquisition using the browser's Geolocation API.
   - Haversine mathematical equations verify coordinates on punch-in against configured perimeter thresholds (Bangalore coordinates center default).
   - Highlights "Inside" or "Outside" geofence tags in tables and dashboards.
4. **Working Hours & Shift Logic:**
   - Shift compliance is dynamically computed.
   - Shifts $\geq$ 8 hours are classified as `Completed`, while shifts < 8 hours are marked as `Incomplete`.
5. **Overtime (OT) Request Workflow:**
   - Employees select a completed shift log, append a justification, and submit an overtime request.
   - Managers and Admins audit pending overtime queues to Approve or Reject requests, updating the original attendance record status.
6. **Attendance Audit & Validation Queue:**
   - Dedicated review inbox for Managers and Admins.
   - Managers view full-size selfies and location coordinates, flag records as `Valid` or `Invalid (Fake/Suspicious)`, and write remarks.
7. **Reports & Data Export:**
   - Interactive report query system filtering by date ranges or employee name.
   - Access controls: Employees see their own records, Managers view their department's team records, and Admins monitor system-wide logs.
   - "Export CSV" tool programmatically compiles and downloads report tables.
8. **Aesthetics & Usability:**
   - Dark Mode support with a global theme switcher.
   - Sleek responsive design utilizing MUI v9 components, smooth transitions, shadow effects, and font styling (Outfit typography).
   - Admin control panel to modify any user's role or department for easy RBAC evaluation.

---

## 🛠️ Technology Stack

- **Frontend:** React.js, Vite, Redux Toolkit, RTK Query, Material UI (MUI v9)
- **Backend:** Node.js, Express.js, JWT, BcryptJS
- **Database:** MongoDB, Mongoose
- **Logging:** Winston Logger (structured API action logging)
- **Testing:** Node.js native test runner (`node --test`)

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) running locally on default port `27017`

### 2. Backend Setup
1. Open a terminal and navigate to the backend server directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *Note: On first startup, the server automatically connects to `mongodb://localhost:27017/attendance-system` and seeds the database with default demo accounts if they do not exist.*

### 3. Frontend Setup
1. Open a new terminal and navigate to the client directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Access the web interface in your browser (typically `http://localhost:5173`). Make sure to grant camera and location permissions when prompted.

---

## 🔑 Demo Credentials

Upon database connection, the backend automatically seeds these three accounts:

| Role | Email | Password | Assigned Department |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Admin@123` | Administration |
| **Manager** | `manager@example.com` | `Manager@123` | HR |
| **Employee** | `employee@example.com` | `Employee@123` | Engineering |

*Tip: You can use the Admin panel (`/users`) inside the app to change any user's role or department to test different department-scoped features (e.g. changing the employee's department to HR so they appear in the Manager's dashboard team feed).*

---

## 🧪 Running Unit Tests

The backend includes unit tests for verifying stats aggregation, status mappings, and Haversine distance computations.
Run them using:
```bash
cd server
npm run test
```
