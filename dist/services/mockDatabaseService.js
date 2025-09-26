"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockDatabaseService = void 0;
/**
 * Mock database service for demonstration purposes
 * This simulates MongoDB operations using in-memory storage
 */
class MockDatabaseService {
    // Doctor operations
    static findDoctorById(id) {
        return this.doctors.get(id) || null;
    }
    static findAvailableDoctors() {
        return Array.from(this.doctors.values()).filter(doctor => doctor.availability);
    }
    static updateDoctorAvailability(id, availability) {
        const doctor = this.doctors.get(id);
        if (doctor) {
            doctor.availability = availability;
            this.doctors.set(id, doctor);
            return doctor;
        }
        return null;
    }
    // Booking operations
    static createBooking(bookingData) {
        const id = 'booking_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        const booking = {
            ...bookingData,
            createdAt: new Date()
        };
        this.bookings.set(id, booking);
        return { booking, id };
    }
    static findBookingById(id) {
        return this.bookings.get(id) || null;
    }
    static updateBooking(id, updates) {
        const booking = this.bookings.get(id);
        if (booking) {
            const updatedBooking = { ...booking, ...updates, updatedAt: new Date() };
            this.bookings.set(id, updatedBooking);
            return updatedBooking;
        }
        return null;
    }
    static getAllBookings() {
        return Array.from(this.bookings.values());
    }
    static getAllBookingsWithIds() {
        return Array.from(this.bookings.entries()).map(([id, booking]) => ({ id, booking }));
    }
    static getAllDoctors() {
        return Array.from(this.doctors.values());
    }
}
exports.MockDatabaseService = MockDatabaseService;
_a = MockDatabaseService;
MockDatabaseService.doctors = new Map();
MockDatabaseService.bookings = new Map();
// Sample doctors data
(() => {
    const sampleDoctors = [
        {
            id: 'doc_001',
            name: 'Dr. Sarah Johnson',
            specialization: 'General Practitioner',
            latitude: 37.7849,
            longitude: -122.4094,
            availability: true,
            rating: 4.8,
            experience: 8,
            phone: '+1234567890',
            email: 'sarah.johnson@callmydoctor.com'
        },
        {
            id: 'doc_002',
            name: 'Dr. Michael Chen',
            specialization: 'Pediatrician',
            latitude: 37.7849,
            longitude: -122.4194,
            availability: true,
            rating: 4.9,
            experience: 12,
            phone: '+1234567891',
            email: 'michael.chen@callmydoctor.com'
        },
        {
            id: 'doc_003',
            name: 'Dr. Emily Rodriguez',
            specialization: 'Emergency Medicine',
            latitude: 37.7949,
            longitude: -122.4094,
            availability: true,
            rating: 4.7,
            experience: 6,
            phone: '+1234567892',
            email: 'emily.rodriguez@callmydoctor.com'
        }
    ];
    sampleDoctors.forEach(doctor => {
        _a.doctors.set(doctor.id, doctor);
    });
})();
