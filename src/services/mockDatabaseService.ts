import { IDoctor, IBooking } from '../types';

/**
 * Mock database service for demonstration purposes
 * This simulates MongoDB operations using in-memory storage
 */
export class MockDatabaseService {
  private static doctors: Map<string, IDoctor> = new Map();
  private static bookings: Map<string, IBooking> = new Map();

  // Sample doctors data
  static {
    const sampleDoctors: IDoctor[] = [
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
        email: 'sarah.johnson@callmydoctor.com',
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
        email: 'michael.chen@callmydoctor.com',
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
        email: 'emily.rodriguez@callmydoctor.com',
      },
    ];

    sampleDoctors.forEach((doctor) => {
      this.doctors.set(doctor.id, doctor);
    });

    // Reset all doctors to available when service initializes
    this.resetAllDoctorsAvailability();
  }

  // Reset all doctors to available
  static resetAllDoctorsAvailability(): void {
    this.doctors.forEach((doctor, id) => {
      doctor.availability = true;
      this.doctors.set(id, doctor);
    });
    console.log('✅ All doctors reset to available');
  }

  // Doctor operations
  static findDoctorById(id: string): IDoctor | null {
    return this.doctors.get(id) || null;
  }

  static findAvailableDoctors(): IDoctor[] {
    return Array.from(this.doctors.values()).filter(
      (doctor) => doctor.availability
    );
  }

  static updateDoctorAvailability(
    id: string,
    availability: boolean
  ): IDoctor | null {
    const doctor = this.doctors.get(id);
    if (doctor) {
      doctor.availability = availability;
      this.doctors.set(id, doctor);
      return doctor;
    }
    return null;
  }

  // Booking operations
  static createBooking(bookingData: Omit<IBooking, 'createdAt'>): {
    booking: IBooking;
    id: string;
  } {
    const id =
      'booking_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const booking: IBooking = {
      ...bookingData,
      createdAt: new Date(),
    };

    this.bookings.set(id, booking);
    return { booking, id };
  }

  static findBookingById(id: string): IBooking | null {
    return this.bookings.get(id) || null;
  }

  static updateBooking(
    id: string,
    updates: Partial<IBooking>
  ): IBooking | null {
    const booking = this.bookings.get(id);
    if (booking) {
      const updatedBooking = { ...booking, ...updates, updatedAt: new Date() };
      this.bookings.set(id, updatedBooking);
      return updatedBooking;
    }
    return null;
  }

  static getAllBookings(): IBooking[] {
    return Array.from(this.bookings.values());
  }

  static getAllBookingsWithIds(): Array<{ id: string; booking: IBooking }> {
    return Array.from(this.bookings.entries()).map(([id, booking]) => ({
      id,
      booking,
    }));
  }

  static getAllDoctors(): IDoctor[] {
    return Array.from(this.doctors.values());
  }
}
