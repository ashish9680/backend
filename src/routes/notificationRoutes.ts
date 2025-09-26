import { Router, Request, Response } from 'express';

const router = Router();

// In-memory storage for push tokens (simple Map for demo; use DB in production)
const pushTokens = new Map<string, string>(); // token -> token (or extend to userId later)

interface RegisterTokenRequest {
  token: string;
}

/**
 * Register push notification token
 * POST /api/notifications/register
 */
router.post(
  '/register',
  (req: Request<{}, {}, RegisterTokenRequest>, res: Response) => {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Token is required',
        });
      }

      // Store token (overwrite if duplicate)
      pushTokens.set(token, token);
      console.log('📱 Push token registered:', token.substring(0, 20) + '...');

      res.status(200).json({
        success: true,
        message: 'Push token registered successfully',
        data: { token: token.substring(0, 20) + '...' },
      });
    } catch (error) {
      console.error('❌ Error registering push token:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error',
      });
    }
  }
);

/**
 * Test notification endpoint (for debugging)
 * POST /api/notifications/test
 * Sends to all registered tokens (demo)
 */
router.post('/test', async (req: Request, res: Response) => {
  try {
    if (pushTokens.size === 0) {
      return res.status(404).json({
        success: false,
        message: 'No tokens registered',
      });
    }

    // Import here to avoid circular deps
    const {
      PushNotificationService,
    } = require('../services/pushNotificationService');

    const pushService = new PushNotificationService();
    let sentCount = 0;

    for (const token of pushTokens.keys()) {
      try {
        await pushService.sendBookingUpdate(
          'test-booking',
          token,
          'Test Notification 🧪',
          'This is a test push notification from the backend!'
        );
        sentCount++;
      } catch (err) {
        console.error(`Failed to send to token ${token}:`, err);
      }
    }

    res.status(200).json({
      success: true,
      message: `Test notification sent to ${sentCount} tokens`,
    });
  } catch (error) {
    console.error('❌ Error sending test notification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
});

export default router;
