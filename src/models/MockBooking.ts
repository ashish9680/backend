import { MockDatabaseService } from '../services/mockDatabaseService';
import { IBooking } from '../types';

/**
 * Mock Booking model that mimics Mongoose API but uses MockDatabaseService
 */
export class MockBooking {
  private data: IBooking;
  public _id: string;

  constructor(bookingData: Omit<IBooking, 'createdAt'>) {
    this.data = {
      ...bookingData,
      createdAt: new Date()
    };
    this._id = '';
  }

  async save() {
    const result = MockDatabaseService.createBooking(this.data);
    this.data = result.booking;
    this._id = result.id;
    return this;
  }

  static async findById(id: string) {
    const booking = MockDatabaseService.findBookingById(id);
    if (!booking) return null;
    
    const mockBooking = new MockBooking(booking);
    mockBooking._id = id;
    mockBooking.data = booking;
    return {
      ...mockBooking,
      populate: (field: string) => mockBooking.populate(field)
    };
  }

  static async findByIdAndUpdate(id: string, updates: Partial<IBooking>, options?: any) {
    const updated = MockDatabaseService.updateBooking(id, updates);
    if (!updated) return null;
    
    const mockBooking = new MockBooking(updated);
    mockBooking._id = id;
    mockBooking.data = updated;
    return {
      ...mockBooking,
      populate: (field: string) => mockBooking.populate(field)
    };
  }

  static async find(query: any) {
    const allBookingsWithIds = MockDatabaseService.getAllBookingsWithIds();
    const mockBookings = allBookingsWithIds
      .filter(({ booking }) => {
        if (query.status) return booking.status === query.status;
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
      populate: (field: string) => {
        mockBookings.forEach(booking => booking.populate(field));
        return mockBookings;
      },
      sort: (sortOptions: any) => mockBookings,
      skip: (num: number) => mockBookings.slice(num),
      limit: (num: number) => mockBookings.slice(0, num)
    };
  }

  static async countDocuments(query: any) {
    const results = await this.find(query);
    return results.length;
  }

  populate(field: string) {
    if (field === 'doctor' && this.data.doctorId) {
      const doctor = MockDatabaseService.findDoctorById(this.data.doctorId);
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
  set status(value: IBooking['status']) { this.data.status = value; }
  set doctorId(value: string | undefined) { this.data.doctorId = value; }
  set estimatedArrival(value: string | undefined) { this.data.estimatedArrival = value; }
  set distance(value: number | undefined) { this.data.distance = value; }
  set travelTime(value: number | undefined) { this.data.travelTime = value; }

  toJSON() {
    return {
      _id: this._id,
      id: this._id,
      ...this.data
    };
  }
}