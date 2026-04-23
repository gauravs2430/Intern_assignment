const { pool } = require('../config/database');

/**
 * Add School API
 * POST /addSchool
 * 
 * Validates input data and inserts a new school into the database.
 */
const addSchool = async (req, res) => {
    try {
        const { name, address, latitude, longitude } = req.body;

        // ─── Input Validation ───────────────────────────────────────

        // Check if all required fields are present
        if (!name || !address || latitude === undefined || longitude === undefined) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: name, address, latitude, longitude'
            });
        }

        // Validate name
        if (typeof name !== 'string' || name.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Name must be a non-empty string'
            });
        }

        if (name.trim().length > 255) {
            return res.status(400).json({
                success: false,
                message: 'Name must not exceed 255 characters'
            });
        }

        // Validate address
        if (typeof address !== 'string' || address.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Address must be a non-empty string'
            });
        }

        if (address.trim().length > 255) {
            return res.status(400).json({
                success: false,
                message: 'Address must not exceed 255 characters'
            });
        }

        // Validate latitude
        const lat = parseFloat(latitude);
        if (isNaN(lat) || lat < -90 || lat > 90) {
            return res.status(400).json({
                success: false,
                message: 'Latitude must be a valid number between -90 and 90'
            });
        }

        // Validate longitude
        const lng = parseFloat(longitude);
        if (isNaN(lng) || lng < -180 || lng > 180) {
            return res.status(400).json({
                success: false,
                message: 'Longitude must be a valid number between -180 and 180'
            });
        }

        // ─── Insert into Database ───────────────────────────────────

        const insertQuery = `
            INSERT INTO schools (name, address, latitude, longitude) 
            VALUES (?, ?, ?, ?)
        `;

        const [result] = await pool.query(insertQuery, [
            name.trim(),
            address.trim(),
            lat,
            lng
        ]);

        return res.status(201).json({
            success: true,
            message: 'School added successfully',
            data: {
                id: result.insertId,
                name: name.trim(),
                address: address.trim(),
                latitude: lat,
                longitude: lng
            }
        });

    } catch (error) {
        console.error('Error adding school:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * List Schools API
 * GET /listSchools
 * 
 * Fetches all schools, sorts them by proximity to the user's location
 * using the Haversine formula, and returns the sorted list.
 */
const listSchools = async (req, res) => {
    try {
        const { latitude, longitude } = req.query;

        // ─── Input Validation ───────────────────────────────────────

        if (latitude === undefined || longitude === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Both latitude and longitude query parameters are required'
            });
        }

        const userLat = parseFloat(latitude);
        const userLng = parseFloat(longitude);

        if (isNaN(userLat) || userLat < -90 || userLat > 90) {
            return res.status(400).json({
                success: false,
                message: 'Latitude must be a valid number between -90 and 90'
            });
        }

        if (isNaN(userLng) || userLng < -180 || userLng > 180) {
            return res.status(400).json({
                success: false,
                message: 'Longitude must be a valid number between -180 and 180'
            });
        }

        // ─── Fetch All Schools ──────────────────────────────────────

        const [schools] = await pool.query('SELECT * FROM schools');

        if (schools.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'No schools found',
                data: []
            });
        }

        // ─── Calculate Distance & Sort ──────────────────────────────

        const schoolsWithDistance = schools.map(school => {
            const distance = calculateHaversineDistance(
                userLat,
                userLng,
                school.latitude,
                school.longitude
            );
            return {
                id: school.id,
                name: school.name,
                address: school.address,
                latitude: school.latitude,
                longitude: school.longitude,
                distance: parseFloat(distance.toFixed(2)) // distance in km
            };
        });

        // Sort by distance (nearest first)
        schoolsWithDistance.sort((a, b) => a.distance - b.distance);

        return res.status(200).json({
            success: true,
            message: `Found ${schoolsWithDistance.length} school(s)`,
            data: schoolsWithDistance
        });

    } catch (error) {
        console.error('Error listing schools:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

/**
 * Haversine Formula
 * 
 * Calculates the great-circle distance between two points on Earth
 * given their latitude and longitude in decimal degrees.
 * 
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
const calculateHaversineDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in kilometers

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
};

const toRadians = (degrees) => {
    return degrees * (Math.PI / 180);
};

module.exports = { addSchool, listSchools };
