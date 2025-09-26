import { Router } from 'express';
import {
  getAvailableDoctors,
  getAllDoctors,
  getDoctorById,
  updateDoctorAvailability,
} from '../controllers/doctorController';

const router = Router();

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
          radius:
            'number (optional) - Search radius in kilometers (default: 30)',
        },
      },
      example: {
        url: '/api/doctors/available?latitude=40.7128&longitude=-74.0060&radius=10',
        description: 'Find available doctors within 10km of New York City',
      },
    });
  }

  // If parameters provided, use the actual controller
  getAvailableDoctors(req, res);
});

// GET /api/doctors - Get all doctors with pagination
router.get('/', getAllDoctors);

// GET /api/doctors/:id - Get doctor by ID
router.get('/:id', getDoctorById);

// PATCH /api/doctors/:id/availability - Update doctor availability
router.patch('/:id/availability', updateDoctorAvailability);

export default router;
