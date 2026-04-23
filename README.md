# School Management API

A Node.js REST API for managing school data, built with **Express.js** and **MySQL**. This API allows users to add new schools and retrieve a sorted list of schools based on proximity to a given location.

> **Assignment:** Educase India - Node.js Intern Assignment

---

## 🚀 Features

- **Add School** – Register new schools with name, address, and coordinates
- **List Schools** – Get all schools sorted by distance from user's location (Haversine formula)
- **Input Validation** – Comprehensive validation for all API inputs
- **Auto Database Setup** – Automatically creates database and table on first run
- **CORS Enabled** – Ready for cross-origin requests

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web framework |
| MySQL | Database |
| mysql2 | MySQL driver (with promises) |
| dotenv | Environment variables |
| cors | Cross-origin resource sharing |

---

## 📁 Project Structure

```
Educase_india/
├── src/
│   ├── config/
│   │   └── database.js          # MySQL connection pool & DB initialization
│   ├── controllers/
│   │   └── schoolController.js  # Business logic for school APIs
│   ├── routes/
│   │   └── schoolRoutes.js      # API route definitions
│   └── server.js                # Express app entry point
├── .env                         # Environment variables (not committed)
├── .env.example                 # Environment variables template
├── .gitignore
├── package.json
├── School_Management_API.postman_collection.json
└── README.md
```

---

## ⚙️ Setup & Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- [MySQL](https://www.mysql.com/) (v8.0 or higher)

### 1. Clone the repository

```bash
git clone <repository-url>
cd Educase_india
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example env file and update it with your MySQL credentials:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=school_management
DB_PORT=3306
PORT=3000
```

### 4. Start MySQL

Make sure your MySQL server is running.

### 5. Run the server

**Development mode (with auto-reload):**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

The server will:
1. Automatically create the `school_management` database if it doesn't exist
2. Create the `schools` table if it doesn't exist
3. Start listening on the configured port (default: 3000)

---

## 📚 API Documentation

### Base URL

```
http://localhost:3000
```

---

### 1. Add School

**Endpoint:** `POST /addSchool`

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

**Validation Rules:**
| Field | Type | Rules |
|-------|------|-------|
| name | string | Required, non-empty, max 255 chars |
| address | string | Required, non-empty, max 255 chars |
| latitude | float | Required, must be between -90 and 90 |
| longitude | float | Required, must be between -180 and 180 |

**Success Response (201):**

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

**Error Response (400):**

```json
{
    "success": false,
    "message": "All fields are required: name, address, latitude, longitude"
}
```

---

### 2. List Schools

**Endpoint:** `GET /listSchools`

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| latitude | float | User's current latitude (-90 to 90) |
| longitude | float | User's current longitude (-180 to 180) |

**Example Request:**

```
GET /listSchools?latitude=28.6139&longitude=77.2090
```

**Success Response (200):**

```json
{
    "success": true,
    "message": "Found 2 school(s)",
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
            "id": 1,
            "name": "Delhi Public School",
            "address": "Sector 10, Dwarka, New Delhi, 110075",
            "latitude": 28.5921,
            "longitude": 77.046,
            "distance": 17.34
        }
    ]
}
```

> **Note:** The `distance` field is in **kilometers**, calculated using the Haversine formula.

---

## 📐 Distance Calculation

The API uses the **Haversine formula** to calculate the great-circle distance between two points on Earth:

```
a = sin²(Δlat/2) + cos(lat1) × cos(lat2) × sin²(Δlon/2)
c = 2 × atan2(√a, √(1-a))
d = R × c
```

Where `R = 6371 km` (Earth's radius).

---

## 🗄️ Database Schema

```sql
CREATE TABLE schools (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL,
    latitude FLOAT NOT NULL,
    longitude FLOAT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🧪 Testing with Postman

1. Import the `School_Management_API.postman_collection.json` file into Postman
2. Update the `base_url` variable to match your server URL
3. Run the requests in order:
   - First, add a few schools using the **Add School** requests
   - Then, use the **List Schools** request to see them sorted by proximity

---

## 📝 Author

**Gaurav** – Educase India Internship Assignment

---

## 📄 License

ISC
