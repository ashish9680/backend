import admin from 'firebase-admin';
import { Booking } from '../models/Booking';
import * as path from 'path';

export class PushNotificationService {
  private initialized = false;

  constructor() {
    if (!admin.apps.length) {
      try {
        const serviceAccountPath = path.join(
          __dirname,
          '../../callmydr-firebase-adminsdk-fbsvc-f5941387a6.json'
        );

        // Check if service account file exists
        const fs = require('fs');
        if (fs.existsSync(serviceAccountPath)) {
          admin.initializeApp({
            credential: admin.credential.cert(serviceAccountPath),
          });
          this.initialized = true;
          console.log('✅ Firebase initialized successfully');
        } else {
          console.warn(
            '⚠️ Firebase service account file not found. Push notifications will be disabled.'
          );
        }
      } catch (error: any) {
        console.warn(
          '⚠️ Firebase initialization failed. Push notifications will be disabled:',
          error.message
        );
      }
    }
  }

  async sendBookingConfirmation(bookingId: string, patientToken: string) {
    try {
      if (!this.initialized) {
        console.log('⚠️ Firebase not initialized. Skipping push notification.');
        return;
      }

      const booking = await Booking.findById(bookingId).populate('doctor');

      if (!booking || !booking.doctor) {
        console.error('❌ Booking or doctor not found for push notification');
        return;
      }

      const message = {
        notification: {
          title: 'Doctor Assigned! 🩺',
          body: `Dr. ${booking.doctor.name} will arrive in ${booking.estimatedArrival}`,
        },
        data: {
          bookingId: (booking._id as any).toString(),
          type: 'booking_assigned',
        },
        token: patientToken,
      };

      await admin.messaging().send(message);
      console.log('✅ Push notification sent successfully');
    } catch (error) {
      console.error('❌ Error sending push notification:', error);
    }
  }

  async sendBookingUpdate(
    bookingId: string,
    patientToken: string,
    title: string,
    body: string
  ) {
    try {
      if (!this.initialized) {
        console.log(
          '⚠️ Firebase not initialized. Skipping push notification update.'
        );
        return;
      }

      const message = {
        notification: {
          title,
          body,
        },
        data: {
          bookingId: bookingId,
          type: 'booking_update',
        },
        token: patientToken,
      };

      await admin.messaging().send(message);
      console.log('✅ Push notification update sent successfully');
    } catch (error) {
      console.error('❌ Error sending push notification update:', error);
    }
  }
}
