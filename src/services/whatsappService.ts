import twilio from 'twilio';
import { WhatsAppMessage } from '../types';

export class WhatsAppService {
  private client: twilio.Twilio;
  private fromNumber: string;
  
  constructor() {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
    
    if (!accountSid || !authToken) {
      console.warn('⚠️ Twilio credentials not found. WhatsApp messages will be logged instead of sent.');
      // Create a mock client for development
      this.client = {} as twilio.Twilio;
    } else {
      this.client = twilio(accountSid, authToken);
    }
  }
  
  /**
   * Send WhatsApp message using Twilio
   */
  async sendMessage(message: WhatsAppMessage): Promise<boolean> {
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
    } catch (error) {
      console.error('❌ Error sending WhatsApp message:', error);
      return false;
    }
  }
  
  /**
   * Send booking confirmation to patient
   */
  async sendBookingConfirmation(
    patientPhone: string,
    patientName: string,
    doctorName: string,
    estimatedArrival: string,
    doctorPhone?: string
  ): Promise<boolean> {
    const message: WhatsAppMessage = {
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
  async sendDoctorAssignment(
    doctorPhone: string,
    doctorName: string,
    patientName: string,
    patientPhone: string,
    address: string,
    symptoms: string,
    estimatedDistance: string
  ): Promise<boolean> {
    const message: WhatsAppMessage = {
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
  async sendStatusUpdate(
    patientPhone: string,
    status: string,
    message: string
  ): Promise<boolean> {
    const whatsappMessage: WhatsAppMessage = {
      to: patientPhone,
      body: `📱 *Booking Update*

Status: ${status}
${message}

*CallMyDoctor Team*`
    };
    
    return this.sendMessage(whatsappMessage);
  }
}