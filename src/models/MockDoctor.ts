import { MockDatabaseService } from '../services/mockDatabaseService';
import { IDoctor } from '../types';

/**
 * Mock Doctor model that mimics Mongoose API but uses MockDatabaseService
 */
export class MockDoctor {
  private data: IDoctor;
  private _id: string;

  constructor(doctorData: IDoctor) {
    this.data = doctorData;
    this._id = doctorData.id;
  }

  static async find(query: any) {
    if (query.availability === true) {
      return MockDatabaseService.findAvailableDoctors().map(doctor => new MockDoctor(doctor));
    }
    return MockDatabaseService.getAllDoctors().map(doctor => new MockDoctor(doctor));
  }

  static async findById(id: string) {
    const doctor = MockDatabaseService.findDoctorById(id);
    return doctor ? new MockDoctor(doctor) : null;
  }

  static async findOneAndUpdate(query: any, updates: any) {
    if (query.id) {
      const updated = MockDatabaseService.updateDoctorAvailability(query.id, updates.availability);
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