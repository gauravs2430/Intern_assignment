# 🏫 School Management API

A RESTful API built with **Node.js**, **Express.js**, and **MySQL** for managing school data. Users can register new schools and retrieve a list of nearby schools sorted by geographical proximity using the **Haversine formula**.

> 📌 **Assignment:** Educase India — Node.js Intern Assignment

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [Architecture & How It Works](#-architecture--how-it-works)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#️-installation--setup)
- [Running the Server](#-running-the-server)
- [API Documentation](#-api-documentation)
- [Database Schema](#️-database-schema)
- [Distance Calculation (Haversine)](#-distance-calculation-haversine)
- [Testing with Postman](#-testing-with-postman)
- [Deployment](#-deployment)
- [Author](#-author)

---

## 🔍 Overview

This project implements two core APIs for a School Management system:

1. **Add School (`POST /addSchool`)** — Register a new school with its name, address, and geographic coordinates (latitude & longitude). All inputs are thoroughly validated before insertion.

2. **List Schools (`GET /listSchools`)** — Retrieve all registered schools, sorted by their distance from a user-specified location. The distance is calculated using the Haversine formula, which computes the great-circle distance between two points on Earth's surface.

The API is designed to be production-ready with proper error handling, input validation, CORS support, and automatic database initialization.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Add Schools** | Register schools with name, address, and GPS coordinates |
| **Proximity Search** | Get schools sorted by distance from any location |
| **Haversine Formula** | Accurate great-circle distance calculation in kilometers |
| **Input Validation** | Comprehensive validation for all API inputs (data types, ranges, empty checks) |
| **Auto DB Setup** | Automatically creates the database and table on first run |
| **Connection Pooling** | Efficient MySQL connection management using `mysql2/promise` pool |
| **CORS Enabled** | Cross-origin requests supported out of the box |
| **Error Handling** | Consistent error responses with meaningful messages |
| **Postman Collection** | Ready-to-import collection with 7 pre-built requests |

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| [Node.js](https://nodejs.org/) | 16+ | JavaScript runtime environment |
| [Express.js](https://expressjs.com/) | 4.21.x | Lightweight web framework for building REST APIs |
| [MySQL](https://www.mysql.com/) | 8.0+ | Relational database for storing school data |
| [mysql2](https://www.npmjs.com/package/mysql2) | 3.12.x | MySQL driver with Promise/async-await support |
| [dotenv](https://www.npmjs.com/package/dotenv) | 16.4.x | Loads environment variables from `.env` file |
| [cors](https://www.npmjs.com/package/cors) | 2.8.x | Enables Cross-Origin Resource Sharing |
| [nodemon](https://www.npmjs.com/package/nodemon) | 3.1.x | Auto-restarts server on file changes (dev only) |

---

## 📁 Project Structure

```
Educase_india/
│
├── src/                            # Application source code
│   ├── config/
│   │   └── database.js             # MySQL connection pool & DB initialization
│   ├── controllers/
│   │   └── schoolController.js     # Business logic (add & list schools)
│   ├── routes/
│   │   └── schoolRoutes.js         # API route definitions
│   └── server.js                   # Express app entry point
│
├── .env                            # Environment variables (⚠️ not committed)
├── .env.example                    # Environment variables template
├── .gitignore                      # Git ignore rules
├── package.json                    # Project metadata & dependencies
├── package-lock.json               # Locked dependency versions
├── School_Management_API.postman_collection.json  # Postman collection
└── README.md                       # This file
```

---

## 🧩 Architecture & How It Works

The project follows a clean **MVC-like** architecture (without the View layer, since it's an API):

```
Client Request
     │
     ▼
┌──────────┐     ┌──────────────┐     ┌────────────────────┐     ┌─────────┐
│  Express  │────▶│    Routes    │────▶│    Controllers     │────▶│  MySQL  │
│  Server   │     │ schoolRoutes │     │ schoolController   │     │   DB    │
│ server.js │     │              │     │                    │     │         │
└──────────┘     └──────────────┘     └────────────────────┘     └─────────┘
     │                                        │
     │            Middleware                   │
     ├── cors()                               ├── Input Validation
     ├── express.json()                       ├── Haversine Calculation
     └── express.urlencoded()                 └── Error Handling
```

### File-by-File Breakdown

#### `src/server.js` — Entry Point
- Initializes the Express application
- Registers middleware: CORS, JSON body parser, URL-encoded parser
- Mounts the school routes at the root path (`/`)
- Provides a health-check endpoint at `GET /`
- Includes a global 404 handler for undefined routes
- Includes a global error handler for uncaught errors
- Calls `initializeDatabase()` before starting the server to ensure the DB and table exist

#### `src/config/database.js` — Database Configuration
- Creates a **MySQL connection pool** using `mysql2/promise` for efficient connection management
- The pool maintains up to 10 connections and reuses them across requests (avoids creating a new connection per query)
- `initializeDatabase()` function:
  1. Creates a temporary connection without specifying a database
  2. Runs `CREATE DATABASE IF NOT EXISTS school_management`
  3. Runs `CREATE TABLE IF NOT EXISTS schools (...)` on the pool (which targets the database)
  4. This means **you never need to manually create the database or table** — it's all automated

#### `src/routes/schoolRoutes.js` — Route Definitions
- Maps HTTP methods and paths to controller functions:
  - `POST /addSchool` → `addSchool()`
  - `GET /listSchools` → `listSchools()`
- Keeps routing separate from business logic for cleaner code

#### `src/controllers/schoolController.js` — Business Logic
Contains two main functions:

**`addSchool(req, res)`**
1. Extracts `name`, `address`, `latitude`, `longitude` from the request body
2. Validates each field:
   - All fields must be present (not `undefined` or `null`)
   - `name` and `address` must be non-empty strings, max 255 characters
   - `latitude` must be a number between -90 and 90
   - `longitude` must be a number between -180 and 180
3. If validation passes, inserts into the `schools` table using a parameterized query (prevents SQL injection)
4. Returns the created school with its auto-generated `id`

**`listSchools(req, res)`**
1. Extracts `latitude` and `longitude` from query parameters
2. Validates both are valid coordinates
3. Fetches all schools from the database
4. For each school, calculates the distance from the user's location using the **Haversine formula**
5. Sorts schools by distance (nearest first)
6. Returns the sorted list with a `distance` field (in km) for each school

**`calculateHaversineDistance(lat1, lon1, lat2, lon2)`**
- Implements the Haversine formula to compute the great-circle distance between two GPS coordinates
- Returns the distance in **kilometers**
- Uses Earth's radius of 6,371 km

---

## 📌 Prerequisites

Before you begin, make sure you have:

- **Node.js** (v16 or higher) — [Download here](https://nodejs.org/)
- **MySQL** (v8.0 or higher)
- **npm** (comes bundled with Node.js)
- **Homebrew** (Mac only) — [Install here](https://brew.sh/)

---

## 🗄️ MySQL Setup (First-Time Guide)

> If you already have MySQL installed and running, skip to [Installation & Setup](#️-installation--setup).

### 🍎 Mac (via Homebrew)

#### Step 1 — Install MySQL

```bash
brew install mysql
```

This downloads and installs MySQL. Takes 1-2 minutes. You'll see output ending with:

```
==> Summary
🍺  /opt/homebrew/Cellar/mysql/9.x.x: ...
```

#### Step 2 — Start MySQL Server

```bash
brew services start mysql
```

This starts MySQL as a background service and **auto-starts it on every reboot**. You should see:

```
==> Successfully started `mysql` (label: homebrew.mxcl.mysql)
```

#### Step 3 — Secure the Installation (Set Root Password)

```bash
mysql_secure_installation
```

This is an interactive setup wizard. Here's exactly what you'll see and what to answer:

```
Securing the MySQL server deployment.
Connecting to MySQL using a blank password.

VALIDATE PASSWORD COMPONENT can be used to test passwords
and improve security...
Would you like to setup VALIDATE PASSWORD component?

Press y|Y for Yes, any other key for No:
```
👉 **Press `N`** (not needed for local development)

```
Please set the password for root here.

New password:
Re-enter new password:
```
👉 **Type a password and remember it!** You'll need this for the `.env` file later.

```
Remove anonymous users? (Press y|Y for Yes, any other key for No) :
```
👉 **Press `Y`**

```
Disallow root login remotely? (Press y|Y for Yes, any other key for No) :
```
👉 **Press `Y`**

```
Remove test database and access to it? (Press y|Y for Yes, any other key for No) :
```
👉 **Press `Y`**

```
Reload privilege tables now? (Press y|Y for Yes, any other key for No) :
```
👉 **Press `Y`**

You should see `All done!` at the end.

#### Step 4 — Verify MySQL is Working

```bash
mysql -u root -p
```

It will prompt `Enter password:` — type the password you set in Step 3.

If successful, you'll see:

```
Welcome to the MySQL monitor. Commands end with ; or \g.
Your MySQL connection id is 11
Server version: 9.6.0 Homebrew
...
mysql>
```

Type `exit` and press Enter to quit the MySQL shell.

✅ **MySQL is now installed, running, and secured on your Mac!**

#### Quick Reference — MySQL Commands (Mac)

| Command | What it does |
|---------|-------------|
| `brew services start mysql` | Start MySQL server |
| `brew services stop mysql` | Stop MySQL server |
| `brew services restart mysql` | Restart MySQL server |
| `brew services list` | Check if MySQL is running |
| `mysql -u root -p` | Open MySQL interactive shell |

---

### 🪟 Windows

#### Step 1 — Download MySQL Installer

Go to: https://dev.mysql.com/downloads/installer/

Download the **MySQL Installer** (choose the full version, ~300MB).

#### Step 2 — Run the Installer

1. Launch the downloaded `.msi` file
2. Choose **"Developer Default"** setup type → Click **Next**
3. Click **Execute** to install all components
4. During configuration:
   - Keep defaults for networking (Port 3306)
   - Set **Authentication Method** to "Use Strong Password Encryption"
   - **Set a root password** — remember this!
   - Keep "Configure MySQL Server as a Windows Service" checked ✅
   - Click **Execute** → **Finish**

#### Step 3 — Verify MySQL is Working

Open **Command Prompt** or **PowerShell** and run:

```bash
mysql -u root -p
```

Type your password → you should see the `mysql>` prompt. Type `exit` to quit.

> 💡 If `mysql` is not recognized, add `C:\Program Files\MySQL\MySQL Server 9.0\bin` to your system's PATH environment variable.

---

### 🐧 Linux (Ubuntu / Debian)

#### Step 1 — Install MySQL

```bash
sudo apt update
sudo apt install mysql-server -y
```

#### Step 2 — Start MySQL

```bash
sudo systemctl start mysql
sudo systemctl enable mysql    # Auto-start on boot
```

#### Step 3 — Secure the Installation

```bash
sudo mysql_secure_installation
```

Follow the same prompts as described in the Mac section above (set password, remove anonymous users, etc.).

#### Step 4 — Verify

```bash
sudo mysql -u root -p
```

Type your password → you should see the `mysql>` prompt. Type `exit` to quit.

---

### 🔧 Troubleshooting MySQL

| Problem | Solution |
|---------|----------|
| `ERROR 2002: Can't connect to local MySQL server` | MySQL is not running. Start it with `brew services start mysql` (Mac) or `sudo systemctl start mysql` (Linux) |
| `ERROR 1045: Access denied for user 'root'` | Wrong password. Reset it or re-run `mysql_secure_installation` |
| `mysql: command not found` | MySQL is not in your PATH. Reinstall or add the bin directory to PATH |
| `ERROR 2003: Can't connect to MySQL server on 'localhost'` | Check if MySQL is running on port 3306: `brew services list` (Mac) or `sudo systemctl status mysql` (Linux) |

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Educase_india
```

### 2. Install Dependencies

```bash
npm install
```

This installs all packages listed in `package.json`:
- `express` — web framework
- `mysql2` — MySQL driver with async/await support
- `cors` — cross-origin support
- `dotenv` — loads environment variables from `.env`
- `nodemon` — auto-restarts server on file changes (devDependency)

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Open the `.env` file and update it with your MySQL credentials:

```env
# Database Configuration
DB_HOST=localhost              # MySQL host (keep as localhost for local)
DB_USER=root                   # MySQL username (default: root)
DB_PASSWORD=your_password      # ⚠️ The password you set during mysql_secure_installation
DB_NAME=school_management      # Database name (auto-created by the app)
DB_PORT=3306                   # Default MySQL port (don't change unless custom)

# Server Configuration
PORT=3000                      # Port the API will run on
```

> ⚠️ **Important:** The `.env` file contains your database password and is excluded from Git via `.gitignore`. **Never commit this file.** The `.env.example` file (which IS committed) serves as a template for others.

### 4. Make Sure MySQL is Running

Before starting the server, confirm MySQL is up:

```bash
# Mac
brew services list          # Look for 'mysql' with status 'started'

# Linux
sudo systemctl status mysql

# Windows
# Check Services app → MySQL should show 'Running'
```

---

## 🚀 Running the Server

### Development Mode (auto-reload on file changes)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

### Expected Output

```
✅ Database initialized successfully
✅ Schools table is ready

🚀 Server is running on http://localhost:3000
📚 API Endpoints:
   POST  http://localhost:3000/addSchool
   GET   http://localhost:3000/listSchools?latitude=<lat>&longitude=<lng>
```

> The server automatically creates the `school_management` database and `schools` table if they don't exist. No manual SQL setup needed!

---

## 📚 API Documentation

### Base URL

```
http://localhost:3000
```

---

### `GET /` — Health Check

Check if the API is running.

**Response (200):**
```json
{
    "success": true,
    "message": "School Management API is running",
    "endpoints": {
        "addSchool": "POST /addSchool",
        "listSchools": "GET /listSchools?latitude=<lat>&longitude=<lng>"
    }
}
```

---

### `POST /addSchool` — Add a New School

Register a new school in the database.

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
    "name": "Delhi Public School",
    "address": "Sector 10, Dwarka, New Delhi, 110075",
    "latitude": 28.5921,
    "longitude": 77.0460
}
```

**Field Validations:**

| Field | Type | Rules |
|-------|------|-------|
| `name` | string | Required, non-empty, max 255 characters |
| `address` | string | Required, non-empty, max 255 characters |
| `latitude` | float | Required, valid number between -90 and 90 |
| `longitude` | float | Required, valid number between -180 and 180 |

**Success Response (201 Created):**
```json
{
    "success": true,
    "message": "School added successfully",
    "data": {
        "id": 1,
        "name": "Delhi Public School",
        "address": "Sector 10, Dwarka, New Delhi, 110075",
        "latitude": 28.5921,
        "longitude": 77.046
    }
}
```

**Error Responses:**

| Status | Condition | Message |
|--------|-----------|---------|
| 400 | Missing fields | `All fields are required: name, address, latitude, longitude` |
| 400 | Empty name | `Name must be a non-empty string` |
| 400 | Name too long | `Name must not exceed 255 characters` |
| 400 | Invalid latitude | `Latitude must be a valid number between -90 and 90` |
| 400 | Invalid longitude | `Longitude must be a valid number between -180 and 180` |
| 500 | Server error | `Internal server error` |

---

### `GET /listSchools` — List Schools by Proximity

Retrieve all schools sorted by distance from a given location.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `latitude` | float | ✅ Yes | User's current latitude (-90 to 90) |
| `longitude` | float | ✅ Yes | User's current longitude (-180 to 180) |

**Example Request:**
```
GET /listSchools?latitude=28.6139&longitude=77.2090
```
*(Coordinates for India Gate, New Delhi)*

**Success Response (200 OK):**
```json
{
    "success": true,
    "message": "Found 4 school(s)",
    "data": [
        {
            "id": 4,
            "name": "Modern School",
            "address": "Barakhamba Road, New Delhi, 110001",
            "latitude": 28.6315,
            "longitude": 77.2267,
            "distance": 2.62
        },
        {
            "id": 3,
            "name": "St. Mary's School",
            "address": "Safdarjung Enclave, New Delhi, 110029",
            "latitude": 28.5612,
            "longitude": 77.195,
            "distance": 5.95
        },
        {
            "id": 1,
            "name": "Delhi Public School",
            "address": "Sector 10, Dwarka, New Delhi, 110075",
            "latitude": 28.5921,
            "longitude": 77.046,
            "distance": 17.34
        },
        {
            "id": 2,
            "name": "Ryan International School",
            "address": "Sector 40, Gurugram, Haryana, 122001",
            "latitude": 28.4595,
            "longitude": 77.0266,
            "distance": 24.59
        }
    ]
}
```

> 📏 The `distance` field is in **kilometers (km)**, rounded to 2 decimal places.

**Error Responses:**

| Status | Condition | Message |
|--------|-----------|---------|
| 400 | Missing lat/lng | `Both latitude and longitude query parameters are required` |
| 400 | Invalid latitude | `Latitude must be a valid number between -90 and 90` |
| 400 | Invalid longitude | `Longitude must be a valid number between -180 and 180` |
| 500 | Server error | `Internal server error` |

---

## 🗄️ Database Schema

The API uses a single `schools` table:

```sql
CREATE TABLE schools (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    address     VARCHAR(255) NOT NULL,
    latitude    FLOAT NOT NULL,
    longitude   FLOAT NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

| Column | Type | Description |
|--------|------|-------------|
| `id` | INT (PK) | Auto-incrementing unique identifier |
| `name` | VARCHAR(255) | Name of the school |
| `address` | VARCHAR(255) | Full postal address |
| `latitude` | FLOAT | Geographic latitude (-90 to 90) |
| `longitude` | FLOAT | Geographic longitude (-180 to 180) |
| `created_at` | TIMESTAMP | Auto-set when the record is created |

> 💡 The database and table are created automatically when the server starts for the first time. No manual SQL execution needed.

---

## 📐 Distance Calculation (Haversine)

The **Haversine formula** calculates the shortest distance between two points on Earth's surface, given their latitudes and longitudes. It accounts for Earth's curvature.

### Formula

```
a = sin²(Δlat/2) + cos(lat₁) × cos(lat₂) × sin²(Δlon/2)
c = 2 × atan2(√a, √(1−a))
distance = R × c
```

Where:
- `Δlat` = difference in latitudes (in radians)
- `Δlon` = difference in longitudes (in radians)
- `R` = Earth's radius = **6,371 km**
- Result is in **kilometers**

### Implementation

```javascript
const calculateHaversineDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
};
```

### Example

| From | To | Distance |
|------|----|----------|
| India Gate (28.61, 77.21) | Modern School (28.63, 77.23) | ~2.62 km |
| India Gate (28.61, 77.21) | DPS Dwarka (28.59, 77.05) | ~17.34 km |
| Mumbai (19.08, 72.88) | DPS Dwarka (28.59, 77.05) | ~1,139 km |

---

## 🧪 Testing with Postman

### Importing the Collection

1. Open **Postman**
2. Click **Import** (top-left)
3. Drag and drop `School_Management_API.postman_collection.json` or browse to select it
4. The collection **"School Management API - Educase India"** will appear in your sidebar

### Collection Contents

The collection includes **7 pre-built requests**:

| # | Request | Method | Description |
|---|---------|--------|-------------|
| 1 | Health Check | GET | Verify the API is running |
| 2 | Add School | POST | Add "Delhi Public School" |
| 3 | Add School - Example 2 | POST | Add "Ryan International School" |
| 4 | Add School - Example 3 | POST | Add "St. Mary's School" |
| 5 | Add School - Example 4 | POST | Add "Modern School" |
| 6 | List Schools (from Delhi) | GET | Schools sorted from India Gate, Delhi |
| 7 | List Schools (from Mumbai) | GET | Schools sorted from Mumbai (larger distances) |

### Updating the Base URL

- For **local testing**: The default `{{base_url}}` is `http://localhost:3000` (no change needed)
- For **deployed API**: Edit the collection variable `base_url` to your deployed URL

### Suggested Testing Flow

1. ✅ Run **Health Check** to confirm the server is up
2. ✅ Run all four **Add School** requests to populate the database
3. ✅ Run **List Schools (from Delhi)** — schools should be sorted nearest to farthest
4. ✅ Run **List Schools (from Mumbai)** — all schools should show ~1000+ km distance
5. ✅ Try sending invalid data (empty name, latitude > 90, etc.) to test validation

---

## 🌐 Deployment

### Option 1: Railway (Recommended — supports MySQL)

1. Push your code to GitHub
2. Go to [railway.app](https://railway.app/) → New Project → Deploy from GitHub
3. Add a **MySQL** plugin from the Railway dashboard
4. Set environment variables in Railway using the MySQL plugin credentials
5. Railway auto-detects `npm start` and deploys

### Option 2: Render

1. Push to GitHub
2. Go to [render.com](https://render.com/) → New Web Service
3. Use a cloud MySQL provider like [PlanetScale](https://planetscale.com/) or [Aiven](https://aiven.io/)
4. Set environment variables in Render dashboard
5. Set Build Command: `npm install`, Start Command: `npm start`

### Option 3: Vercel (Serverless)

⚠️ Not recommended for this project as Express apps need refactoring for Vercel's serverless functions.

---

## 🔧 Useful Commands

| Command | Description |
|---------|-------------|
| `npm install` | Install all dependencies |
| `npm run dev` | Start server in development mode (auto-reload) |
| `npm start` | Start server in production mode |
| `brew services start mysql` | Start MySQL (Mac) |
| `brew services stop mysql` | Stop MySQL (Mac) |
| `mysql -u root -p` | Open MySQL CLI |

---

## 📝 Author

**Gaurav** — Built for the Educase India Node.js Internship Assignment

---

## 📄 License

ISC
