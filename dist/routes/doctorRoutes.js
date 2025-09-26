"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const doctorController_1 = require("../controllers/doctorController");
const router = (0, express_1.Router)();
// GET /api/doctors/available - Get available doctors near location
router.get('/available', (req, res) => {
    const { latitude, longitude, radius } = req.query;
    // If no parameters provided, return usage information
    if (!latitude && !longitude) {
        return res.status(200).json({
            success: true,
            message: 'Available Doctors Endpoint',
            description: 'Get available doctors near a specific location',
            usage: {
                endpoint: '/api/doctors/available',
                method: 'GET',
                parameters: {
                    latitude: 'number (required) - Latitude coordinate (-90 to 90)',
                    longitude: 'number (required) - Longitude coordinate (-180 to 180)',
                    radius: 'number (optional) - Search radius in kilometers (default: 30)',
                },
            },
            example: {
                url: '/api/doctors/available?latitude=40.7128&longitude=-74.0060&radius=10',
                description: 'Find available doctors within 10km of New York City',
            },
        });
    }
    // If parameters provided, use the actual controller
    (0, doctorController_1.getAvailableDoctors)(req, res);
});
// GET /api/doctors - Get all doctors with pagination
router.get('/', doctorController_1.getAllDoctors);
// GET /api/doctors/:id - Get doctor by ID
router.get('/:id', doctorController_1.getDoctorById);
// PATCH /api/doctors/:id/availability - Update doctor availability
router.patch('/:id/availability', doctorController_1.updateDoctorAvailability);
exports.default = router;
