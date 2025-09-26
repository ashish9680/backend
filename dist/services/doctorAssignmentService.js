"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorAssignmentService = void 0;
// import { Doctor, IDoctorDocument } from '../models/Doctor';
// import { Booking, IBookingDocument } from '../models/Booking';
const MockDoctor_1 = require("../models/MockDoctor");
const MockBooking_1 = require("../models/MockBooking");
const googleMapsService_1 = require("./googleMapsService");
const whatsappService_1 = require("./whatsappService");
class DoctorAssignmentService {
    constructor() {
        this.googleMapsService = new googleMapsService_1.GoogleMapsService();
        this.whatsappService = new whatsappService_1.WhatsAppService();
        this.maxDistanceKm = Number(process.env.DOCTOR_SEARCH_RADIUS_KM) || 30;
        this.maxTravelTimeMinutes = Number(process.env.MAX_TRAVEL_TIME_MINUTES) || 30;
    }
    /**
     * Find and assign the best available doctor for a booking
     */
    async assignDoctor(bookingId) {
        try {
            // Get the booking
            const booking = await MockBooking_1.MockBooking.findById(bookingId);
            if (!booking) {
                throw new Error('Booking not found');
            }
            if (booking.status !== 'pending') {
                throw new Error('Booking is not in pending status');
            }
            // Find nearby available doctors
            const nearbyDoctors = await this.findNearbyDoctors(booking.latitude, booking.longitude);
            if (nearbyDoctors.length === 0) {
                console.log('❌ No available doctors found within range');
                await this.whatsappService.sendStatusUpdate(booking.phone, 'No Doctors Available', 'Sorry, no doctors are available in your area at the moment. We will notify you when a doctor becomes available.');
                return booking;
            }
            // Select the best doctor (closest with shortest travel time)
            const bestDoctor = nearbyDoctors[0];
            // Calculate estimated arrival time
            const estimatedArrival = this.calculateEstimatedArrival(bestDoctor.travelTime);
            // Update booking with assigned doctor
            booking.doctorId = bestDoctor.doctor.id;
            booking.status = 'assigned';
            booking.estimatedArrival = estimatedArrival;
            booking.distance = bestDoctor.distance;
            booking.travelTime = bestDoctor.travelTime;
            await booking.save();
            // Mark doctor as unavailable
            await MockDoctor_1.MockDoctor.findOneAndUpdate({ id: bestDoctor.doctor.id }, { availability: false });
            // Send notifications
            await Promise.all([
                this.whatsappService.sendBookingConfirmation(booking.phone, booking.patientName, bestDoctor.doctor.name, estimatedArrival, bestDoctor.doctor.phone),
                this.whatsappService.sendDoctorAssignment(bestDoctor.doctor.phone || '', bestDoctor.doctor.name, booking.patientName, booking.phone, booking.address, booking.symptoms, `${bestDoctor.distance.toFixed(1)} km`)
            ]);
            console.log(`✅ Doctor ${bestDoctor.doctor.name} assigned to booking ${bookingId}`);
            // Populate doctor details
            await booking.populate('doctor');
            return booking;
        }
        catch (error) {
            console.error('❌ Error assigning doctor:', error);
            throw error;
        }
    }
    /**
     * Find available doctors near patient location
     */
    async findNearbyDoctors(patientLat, patientLng) {
        try {
            // Get all available doctors
            const availableDoctors = await MockDoctor_1.MockDoctor.find({ availability: true });
            if (availableDoctors.length === 0) {
                return [];
            }
            // Calculate distance and travel time for each doctor
            const doctorsWithDistance = await Promise.all(availableDoctors.map(async (doctor) => {
                const distanceResult = await this.googleMapsService.calculateDistance(patientLat, patientLng, doctor.latitude, doctor.longitude);
                return {
                    doctor: doctor,
                    distance: distanceResult.distance,
                    travelTime: distanceResult.duration
                };
            }));
            // Filter doctors within range and sort by travel time
            const nearbyDoctors = doctorsWithDistance
                .filter(item => item.distance <= this.maxDistanceKm &&
                item.travelTime <= this.maxTravelTimeMinutes)
                .sort((a, b) => {
                // Primary sort: travel time (ascending)
                if (a.travelTime !== b.travelTime) {
                    return a.travelTime - b.travelTime;
                }
                // Secondary sort: rating (descending)
                return (b.doctor.rating || 0) - (a.doctor.rating || 0);
            });
            console.log(`📍 Found ${nearbyDoctors.length} doctors within ${this.maxDistanceKm}km`);
            return nearbyDoctors;
        }
        catch (error) {
            console.error('❌ Error finding nearby doctors:', error);
            return [];
        }
    }
    /**
     * Calculate estimated arrival time
     */
    calculateEstimatedArrival(travelTimeMinutes) {
        const now = new Date();
        const arrivalTime = new Date(now.getTime() + (travelTimeMinutes * 60 * 1000));
        return arrivalTime.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }
    /**
     * Release doctor when booking is completed or cancelled
     */
    async releaseDoctorFromBooking(bookingId) {
        try {
            const booking = await MockBooking_1.MockBooking.findById(bookingId);
            if (!booking || !booking.doctorId) {
                return false;
            }
            // Mark doctor as available again
            await MockDoctor_1.MockDoctor.findOneAndUpdate({ id: booking.doctorId }, { availability: true });
            console.log(`✅ Doctor ${booking.doctorId} released from booking ${bookingId}`);
            return true;
        }
        catch (error) {
            console.error('❌ Error releasing doctor:', error);
            return false;
        }
    }
}
exports.DoctorAssignmentService = DoctorAssignmentService;
