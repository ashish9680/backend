"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PushNotificationService = void 0;
const firebase_admin_1 = __importDefault(require("firebase-admin"));
const Booking_1 = require("../models/Booking");
const path = __importStar(require("path"));
class PushNotificationService {
    constructor() {
        this.initialized = false;
        if (!firebase_admin_1.default.apps.length) {
            try {
                const serviceAccountPath = path.join(__dirname, '../../callmydr-firebase-adminsdk-fbsvc-f5941387a6.json');
                // Check if service account file exists
                const fs = require('fs');
                if (fs.existsSync(serviceAccountPath)) {
                    firebase_admin_1.default.initializeApp({
                        credential: firebase_admin_1.default.credential.cert(serviceAccountPath),
                    });
                    this.initialized = true;
                    console.log('✅ Firebase initialized successfully');
                }
                else {
                    console.warn('⚠️ Firebase service account file not found. Push notifications will be disabled.');
                }
            }
            catch (error) {
                console.warn('⚠️ Firebase initialization failed. Push notifications will be disabled:', error.message);
            }
        }
    }
    async sendBookingConfirmation(bookingId, patientToken) {
        try {
            if (!this.initialized) {
                console.log('⚠️ Firebase not initialized. Skipping push notification.');
                return;
            }
            const booking = await Booking_1.Booking.findById(bookingId).populate('doctor');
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
                    bookingId: booking._id.toString(),
                    type: 'booking_assigned',
                },
                token: patientToken,
            };
            await firebase_admin_1.default.messaging().send(message);
            console.log('✅ Push notification sent successfully');
        }
        catch (error) {
            console.error('❌ Error sending push notification:', error);
        }
    }
    async sendBookingUpdate(bookingId, patientToken, title, body) {
        try {
            if (!this.initialized) {
                console.log('⚠️ Firebase not initialized. Skipping push notification update.');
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
            await firebase_admin_1.default.messaging().send(message);
            console.log('✅ Push notification update sent successfully');
        }
        catch (error) {
            console.error('❌ Error sending push notification update:', error);
        }
    }
}
exports.PushNotificationService = PushNotificationService;
