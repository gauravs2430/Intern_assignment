const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initializeDatabase } = require('./config/database');
const schoolRoutes = require('./routes/schoolRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ──────────────────────────────────────────────────

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ─────────────────────────────────────────────────────

// Health Check
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'School Management API is running',
        endpoints: {
            addSchool: 'POST /addSchool',
            listSchools: 'GET /listSchools?latitude=<lat>&longitude=<lng>'
        }
    });
});

// School API Routes
app.use('/', schoolRoutes);

// ─── 404 Handler ────────────────────────────────────────────────

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found`
    });
});

// ─── Error Handler ──────────────────────────────────────────────

app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// ─── Start Server ───────────────────────────────────────────────

const startServer = async () => {
    try {
        // Initialize database and create table
        await initializeDatabase();

        app.listen(PORT, () => {
            console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
            console.log(`📚 API Endpoints:`);
            console.log(`   POST  http://localhost:${PORT}/addSchool`);
            console.log(`   GET   http://localhost:${PORT}/listSchools?latitude=<lat>&longitude=<lng>\n`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
