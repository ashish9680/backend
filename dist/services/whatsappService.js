"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppService = void 0;
const twilio_1 = __importDefault(require("twilio"));
class WhatsAppService {
    constructor() {
        const accountSid = process.env.TWILIO_ACCOUNT_SID;
        const authToken = process.env.TWILIO_AUTH_TOKEN;
        this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
        if (!accountSid || !authToken) {
            console.warn('⚠️ Twilio credentials not found. WhatsApp messages will be logged instead of sent.');
            // Create a mock client for development
            this.client = {};
        }
        else {
            this.client = (0, twilio_1.default)(accountSid, authToken);
        }
    }
    /**
     * Send WhatsApp message using Twilio
     */
    async sendMessage(message) {
        try {
            if (!this.client.messages) {
                // Development mode - just log the message
                console.log('📱 WhatsApp Message (Dev Mode):', {
                    to: message.to,
                    body: message.body,
                    from: this.fromNumber
                });
                return true;
            }
            const twilioMessage = await this.client.messages.create({
                body: message.body,
                from: this.fromNumber,
                to: `whatsapp:${message.to}`,
                ...(message.mediaUrl && { mediaUrl: [message.mediaUrl] })
            });
            console.log('✅ WhatsApp message sent:', twilioMessage.sid);
            return true;
        }
        catch (error) {
            console.error('❌ Error sending WhatsApp message:', error);
            return false;
        }
    }
    /**
     * Send booking confirmation to patient
     */
    async sendBookingConfirmation(patientPhone, patientName, doctorName, estimatedArrival, doctorPhone) {
        const message = {
            to: patientPhone,
            body: `🩺 *Booking Confirmed!*

Hi ${patientName},

Your doctor request has been confirmed! 

👨‍⚕️ *Doctor:* Dr. ${doctorName}
⏰ *Estimated Arrival:* ${estimatedArrival}
${doctorPhone ? `📞 *Doctor's Phone:* ${doctorPhone}` : ''}

The doctor will arrive at your location within the estimated time. Please keep your phone available.

For emergencies, call 911 immediately.

*CallMyDoctor Team*`
        };
        return this.sendMessage(message);
    }
    /**
     * Send doctor assignment notification
     */
    async sendDoctorAssignment(doctorPhone, doctorName, patientName, patientPhone, address, symptoms, estimatedDistance) {
        const message = {
            to: doctorPhone,
            body: `👨‍⚕️ *New Patient Assignment*

Hi Dr. ${doctorName},

You have been assigned a new patient:

👤 *Patient:* ${patientName}
📞 *Phone:* ${patientPhone}
📍 *Location:* ${address}
🏥 *Symptoms:* ${symptoms}
📏 *Distance:* ${estimatedDistance}

Please confirm your availability and proceed to the patient's location.

*CallMyDoctor System*`
        };
        return this.sendMessage(message);
    }
    /**
     * Send booking status update
     */
    async sendStatusUpdate(patientPhone, status, message) {
        const whatsappMessage = {
            to: patientPhone,
            body: `📱 *Booking Update*

Status: ${status}
${message}

*CallMyDoctor Team*`
        };
        return this.sendMessage(whatsappMessage);
    }
}
exports.WhatsAppService = WhatsAppService;
