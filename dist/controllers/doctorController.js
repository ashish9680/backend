"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateDoctorAvailability = exports.getDoctorById = exports.getAllDoctors = exports.getAvailableDoctors = void 0;
const mockDatabaseService_1 = require("../services/mockDatabaseService");
const googleMapsService_1 = require("../services/googleMapsService");
const googleMapsService = new googleMapsService_1.GoogleMapsService();
/**
 * Get available doctors near a location
 * GET /api/doctors/available?latitude=&longitude=&radius=
 */
const getAvailableDoctors = async (req, res) => {
    try {
        const { latitude, longitude, radius } = req.query;
        // Validate coordinates
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);
        const searchRadius = parseFloat(radius) || 30; // Default 30km
        if (isNaN(lat) || isNaN(lng)) {
            res.status(400).json({
                success: false,
                message: 'Valid latitude and longitude are required',
            });
            return;
        }
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            res.status(400).json({
                success: false,
                message: 'Invalid coordinates',
            });
            return;
        }
        // Get all available doctors
        const availableDoctors = mockDatabaseService_1.MockDatabaseService.findAvailableDoctors();
        if (availableDoctors.length === 0) {
            res.status(200).json({
                success: true,
                data: [],
                message: 'No doctors available at the moment',
            });
            return;
        }
        // Calculate distances and filter by radius
        const doctorsWithDistance = await Promise.all(availableDoctors.map(async (doctor) => {
            const distanceResult = await googleMapsService.calculateDistance(lat, lng, doctor.latitude, doctor.longitude);
            return {
                ...doctor,
                distance: distanceResult.distance,
                travelTime: distanceResult.duration,
                estimatedArrival: calculateEstimatedArrival(distanceResult.duration),
            };
        }));
        // Filter doctors within radius and sort by distance
        const nearbyDoctors = doctorsWithDistance
            .filter((doctor) => doctor.distance <= searchRadius)
            .sort((a, b) => a.distance - b.distance);
        res.status(200).json({
            success: true,
            data: nearbyDoctors,
            found: nearbyDoctors.length,
            searchRadius: searchRadius,
        });
    }
    catch (error) {
        console.error('❌ Error fetching available doctors:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
        });
    }
};
exports.getAvailableDoctors = getAvailableDoctors;
/**
 * Get all doctors with pagination
 * GET /api/doctors
 */
const getAllDoctors = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const availability = req.query.availability;
        const specialization = req.query.specialization;
        const query = {};
        if (availability !== undefined) {
            query.availability = availability === 'true';
        }
        if (specialization) {
            query.specialization = new RegExp(specialization, 'i');
        }
        const skip = (page - 1) * limit;
        const allDoctors = mockDatabaseService_1.MockDatabaseService.getAllDoctors();
        const total = allDoctors.length;
        // Apply filters
        let filteredDoctors = allDoctors;
        if (availability !== undefined) {
            filteredDoctors = filteredDoctors.filter((doctor) => doctor.availability === (availability === 'true'));
        }
        if (specialization) {
            filteredDoctors = filteredDoctors.filter((doctor) => doctor.specialization
                ?.toLowerCase()
                .includes(specialization.toLowerCase()));
        }
        // Pagination
        const doctors = filteredDoctors.slice(skip, skip + limit);
        res.status(200).json({
            success: true,
            data: doctors,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        console.error('❌ Error fetching doctors:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
        });
    }
};
exports.getAllDoctors = getAllDoctors;
/**
 * Get doctor by ID
 * GET /api/doctors/:id
 */
const getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;
        const doctor = mockDatabaseService_1.MockDatabaseService.findDoctorById(id);
        if (!doctor) {
            res.status(404).json({
                success: false,
                message: 'Doctor not found',
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: doctor,
        });
    }
    catch (error) {
        console.error('❌ Error fetching doctor:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
        });
    }
};
exports.getDoctorById = getDoctorById;
/**
 * Update doctor availability
 * PATCH /api/doctors/:id/availability
 */
const updateDoctorAvailability = async (req, res) => {
    try {
        const { id } = req.params;
        const { availability } = req.body;
        if (typeof availability !== 'boolean') {
            res.status(400).json({
                success: false,
                message: 'Availability must be a boolean value',
            });
            return;
        }
        const doctor = mockDatabaseService_1.MockDatabaseService.updateDoctorAvailability(id, availability);
        if (!doctor) {
            res.status(404).json({
                success: false,
                message: 'Doctor not found',
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Doctor availability updated successfully',
            data: doctor,
        });
    }
    catch (error) {
        console.error('❌ Error updating doctor availability:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
        });
    }
};
exports.updateDoctorAvailability = updateDoctorAvailability;
/**
 * Helper function to calculate estimated arrival time
 */
function calculateEstimatedArrival(travelTimeMinutes) {
    const now = new Date();
    const arrivalTime = new Date(now.getTime() + travelTimeMinutes * 60 * 1000);
    return arrivalTime.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
}
