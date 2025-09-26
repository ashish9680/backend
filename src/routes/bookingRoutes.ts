import { Router } from 'express';
import {
  createBooking,
  assignDoctor,
  getBookingById,
  updateBookingStatus,
  getAllBookings,
} from '../controllers/bookingControllerFixed';
import { PushNotificationService } from '../services/pushNotificationService';

const router = Router();
const pushNotificationService = new PushNotificationService();

// POST /api/bookings - Create new booking
router.post('/', createBooking);

// POST /api/assign-doctor - Assign doctor to booking
router.post('/assign-doctor', assignDoctor);

// GET /api/bookings - Get all bookings with pagination
router.get('/', getAllBookings);

// GET /api/bookings/:id - Get booking by ID
router.get('/:id', getBookingById);

// PATCH /api/bookings/:id/status - Update booking status
router.patch('/:id/status', updateBookingStatus);

// POST /api/notifications/register - Register push notification token
router.post('/notifications/register', (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Push token is required',
      });
    }

    console.log('📱 Push token registered:', token);
    res.status(200).json({
      success: true,
      message: 'Push token registered successfully',
    });
  } catch (error) {
    console.error('❌ Error registering push token:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

// POST /api/notifications/test - Send test notification
router.post('/notifications/test', async (req, res) => {
  try {
    // For testing purposes, we'll send a test notification
    // In a real app, you'd get the token from the user's session or database
    const testToken =
      req.body.token || req.headers.authorization?.replace('Bearer ', '');

    if (!testToken) {
      return res.status(400).json({
        success: false,
        message: 'No push token provided. Please register a token first.',
      });
    }

    await pushNotificationService.sendBookingUpdate(
      'test',
      testToken,
      '🧪 Test Notification',
      'This is a test push notification from CallMyDoctor!'
    );

    res.status(200).json({
      success: true,
      message: 'Test notification sent successfully',
    });
  } catch (error) {
    console.error('❌ Error sending test notification:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send test notification',
    });
  }
});

export default router;
