"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockBooking = void 0;
const mockDatabaseService_1 = require("../services/mockDatabaseService");
/**
 * Mock Booking model that mimics Mongoose API but uses MockDatabaseService
 */
class MockBooking {
    constructor(bookingData) {
        this.data = {
            ...bookingData,
            createdAt: new Date()
        };
        this._id = '';
    }
    async save() {
        const result = mockDatabaseService_1.MockDatabaseService.createBooking(this.data);
        this.data = result.booking;
        this._id = result.id;
        return this;
    }
    static async findById(id) {
        const booking = mockDatabaseService_1.MockDatabaseService.findBookingById(id);
        if (!booking)
            return null;
        const mockBooking = new MockBooking(booking);
        mockBooking._id = id;
        mockBooking.data = booking;
        return {
            ...mockBooking,
            populate: (field) => mockBooking.populate(field)
        };
    }
    static async findByIdAndUpdate(id, updates, options) {
        const updated = mockDatabaseService_1.MockDatabaseService.updateBooking(id, updates);
        if (!updated)
            return null;
        const mockBooking = new MockBooking(updated);
        mockBooking._id = id;
        mockBooking.data = updated;
        return {
            ...mockBooking,
            populate: (field) => mockBooking.populate(field)
        };
    }
    static async find(query) {
        const allBookingsWithIds = mockDatabaseService_1.MockDatabaseService.getAllBookingsWithIds();
        const mockBookings = allBookingsWithIds
            .filter(({ booking }) => {
            if (query.status)
                return booking.status === query.status;
            return true;
        })
            .map(({ id, booking }) => {
            const mockBooking = new MockBooking(booking);
            mockBooking._id = id;
            mockBooking.data = booking;
            return mockBooking;
        });
        return {
            ...mockBookings,
            populate: (field) => {
                mockBookings.forEach(booking => booking.populate(field));
                return mockBookings;
            },
            sort: (sortOptions) => mockBookings,
            skip: (num) => mockBookings.slice(num),
            limit: (num) => mockBookings.slice(0, num)
        };
    }
    static async countDocuments(query) {
        const results = await this.find(query);
        return results.length;
    }
    populate(field) {
        if (field === 'doctor' && this.data.doctorId) {
            const doctor = mockDatabaseService_1.MockDatabaseService.findDoctorById(this.data.doctorId);
            if (doctor) {
                this.data.doctor = doctor;
            }
        }
        return this;
    }
    // Getters to access data
    get patientName() { return this.data.patientName; }
    get phone() { return this.data.phone; }
    get address() { return this.data.address; }
    get latitude() { return this.data.latitude; }
    get longitude() { return this.data.longitude; }
    get symptoms() { return this.data.symptoms; }
    get status() { return this.data.status; }
    get doctorId() { return this.data.doctorId; }
    get doctor() { return this.data.doctor; }
    get estimatedArrival() { return this.data.estimatedArrival; }
    get distance() { return this.data.distance; }
    get travelTime() { return this.data.travelTime; }
    get createdAt() { return this.data.createdAt; }
    get updatedAt() { return this.data.updatedAt; }
    // Setters
    set status(value) { this.data.status = value; }
    set doctorId(value) { this.data.doctorId = value; }
    set estimatedArrival(value) { this.data.estimatedArrival = value; }
    set distance(value) { this.data.distance = value; }
    set travelTime(value) { this.data.travelTime = value; }
    toJSON() {
        return {
            _id: this._id,
            id: this._id,
            ...this.data
        };
    }
}
exports.MockBooking = MockBooking;
