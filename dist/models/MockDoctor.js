"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockDoctor = void 0;
const mockDatabaseService_1 = require("../services/mockDatabaseService");
/**
 * Mock Doctor model that mimics Mongoose API but uses MockDatabaseService
 */
class MockDoctor {
    constructor(doctorData) {
        this.data = doctorData;
        this._id = doctorData.id;
    }
    static async find(query) {
        if (query.availability === true) {
            return mockDatabaseService_1.MockDatabaseService.findAvailableDoctors().map(doctor => new MockDoctor(doctor));
        }
        return mockDatabaseService_1.MockDatabaseService.getAllDoctors().map(doctor => new MockDoctor(doctor));
    }
    static async findById(id) {
        const doctor = mockDatabaseService_1.MockDatabaseService.findDoctorById(id);
        return doctor ? new MockDoctor(doctor) : null;
    }
    static async findOneAndUpdate(query, updates) {
        if (query.id) {
            const updated = mockDatabaseService_1.MockDatabaseService.updateDoctorAvailability(query.id, updates.availability);
            return updated ? new MockDoctor(updated) : null;
        }
        return null;
    }
    // Getters to access data
    get id() { return this.data.id; }
    get name() { return this.data.name; }
    get specialization() { return this.data.specialization; }
    get latitude() { return this.data.latitude; }
    get longitude() { return this.data.longitude; }
    get availability() { return this.data.availability; }
    get rating() { return this.data.rating; }
    get experience() { return this.data.experience; }
    get phone() { return this.data.phone; }
    get email() { return this.data.email; }
    toJSON() {
        return {
            _id: this._id,
            ...this.data
        };
    }
}
exports.MockDoctor = MockDoctor;
