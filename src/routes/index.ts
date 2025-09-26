import { Router } from 'express';
import bookingRoutes from './bookingRoutes';
import doctorRoutes from './doctorRoutes';
import notificationRoutes from './notificationRoutes';

const router = Router();

// Root API endpoint
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Doctor Booking API Server',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      health: '/api/health',
      bookings: '/api/bookings',
      doctors: '/api/doctors',
      assignDoctor: '/api/assign-doctor',
      notifications: '/api/notifications',
    },
  });
});

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Doctor Booking API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// API routes
router.use('/bookings', bookingRoutes);
router.use('/doctors', doctorRoutes);
router.use('/notifications', notificationRoutes);

// Assign doctor endpoint - GET returns usage info, POST assigns doctor
router.get('/assign-doctor', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Assign Doctor Endpoint',
    method: 'POST',
    description: 'Assigns an available doctor to a pending booking',
    usage: {
      endpoint: '/api/assign-doctor',
      method: 'POST',
      body: {
        bookingId:
          'string (required) - The ID of the booking to assign a doctor to',
      },
    },
    example: {
      bookingId: 'booking_123',
    },
  });
});

router.post('/assign-doctor', (req, res) => {
  const { assignDoctor } = require('../controllers/bookingControllerFixed');
  assignDoctor(req, res);
});

export default router;
