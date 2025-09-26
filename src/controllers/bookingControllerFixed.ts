import { Request, Response } from 'express';
import { MockDatabaseService } from '../services/mockDatabaseService';
import { WhatsAppService } from '../services/whatsappService';
import { PushNotificationService } from '../services/pushNotificationService';
import { GoogleMapsService } from '../services/googleMapsService';

const whatsappService = new WhatsAppService();
const pushNotificationService = new PushNotificationService();
const googleMapsService = new GoogleMapsService();

/**
 * Create a new booking request
 * POST /api/bookings
 */
export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { patientName, phone, address, latitude, longitude, symptoms } =
      req.body;

    // Validate required fields
    if (!patientName || !phone || !address || !symptoms) {
      res.status(400).json({
        success: false,
        message:
          'All fields are required: patientName, phone, address, symptoms',
      });
      return;
    }

    // Validate coordinates (allow 0,0 but check for undefined/null and valid ranges)
    if (
      latitude === undefined ||
      latitude === null ||
      longitude === undefined ||
      longitude === null ||
      typeof latitude !== 'number' ||
      typeof longitude !== 'number' ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      res.status(400).json({
        success: false,
        message:
          'Valid latitude and longitude coordinates are required (latitude: -90 to 90, longitude: -180 to 180)',
      });
      return;
    }

    // Create new booking using mock database
    const result = MockDatabaseService.createBooking({
      patientName,
      phone,
      address,
      latitude,
      longitude,
      symptoms,
      status: 'pending',
      pushToken: req.body.pushToken, // Add push token from request
    });

    console.log(`📝 New booking created: ${result.id} for ${patientName}`);

    // Send immediate push notification for booking confirmation
    if (req.body.pushToken) {
      await pushNotificationService.sendBookingUpdate(
        result.id,
        req.body.pushToken,
        'Booking Received! 📋',
        `Your doctor request has been received. We'll assign a doctor shortly.`
      );
      console.log('✅ Booking confirmation push notification sent');
    }

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        id: result.id,
        _id: result.id,
        ...result.booking,
      },
    });
  } catch (error) {
    console.error('❌ Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Assign a doctor to a booking
 * POST /api/assign-doctor
 */
export const assignDoctor = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { bookingId } = req.body;

    if (!bookingId) {
      res.status(400).json({
        success: false,
        message: 'Booking ID is required',
      });
      return;
    }

    // Get booking
    const booking = MockDatabaseService.findBookingById(bookingId);
    if (!booking) {
      res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
      return;
    }

    if (booking.status !== 'pending') {
      res.status(400).json({
        success: false,
        message: 'Booking is not in pending status',
      });
      return;
    }

    // Find available doctors nearby
    const availableDoctors = MockDatabaseService.findAvailableDoctors();
    if (availableDoctors.length === 0) {
      res.status(404).json({
        success: false,
        message: 'No doctors available at the moment',
      });
      return;
    }

    // Calculate distances and find best doctor within 30 minutes
    const doctorsWithDistance = await Promise.all(
      availableDoctors.map(async (doctor) => {
        const distanceResult = await googleMapsService.calculateDistance(
          booking.latitude,
          booking.longitude,
          doctor.latitude,
          doctor.longitude
        );

        return {
          doctor,
          distance: distanceResult.distance,
          travelTime: distanceResult.duration,
        };
      })
    );

    // Filter doctors within 30 minutes and sort by travel time
    const eligibleDoctors = doctorsWithDistance
      .filter((doc) => doc.travelTime <= 30)
      .sort((a, b) => a.travelTime - b.travelTime);

    if (eligibleDoctors.length === 0) {
      res.status(404).json({
        success: false,
        message: 'No doctors available within 30 minutes',
      });
      return;
    }

    const selectedDoctor = eligibleDoctors[0];

    // Update booking
    const estimatedArrival = calculateEstimatedArrival(
      selectedDoctor.travelTime
    );
    const updatedBooking = MockDatabaseService.updateBooking(bookingId, {
      doctorId: selectedDoctor.doctor.id,
      status: 'assigned',
      estimatedArrival: estimatedArrival,
      distance: selectedDoctor.distance,
      travelTime: selectedDoctor.travelTime,
      doctor: selectedDoctor.doctor,
    });

    // Update doctor availability
    MockDatabaseService.updateDoctorAvailability(
      selectedDoctor.doctor.id,
      false
    );

    // Send notifications
    await whatsappService.sendBookingConfirmation(
      booking.phone,
      booking.patientName,
      selectedDoctor.doctor.name,
      estimatedArrival,
      selectedDoctor.doctor.phone || ''
    );

    // Send push notification if token available
    if (booking.pushToken) {
      await pushNotificationService.sendBookingConfirmation(
        bookingId,
        booking.pushToken
      );
    }

    console.log(
      `✅ Doctor ${
        selectedDoctor.doctor.name
      } assigned to booking ${bookingId} (${selectedDoctor.distance.toFixed(
        1
      )}km, ${selectedDoctor.travelTime.toFixed(0)}min)`
    );

    res.status(200).json({
      success: true,
      message: 'Doctor assigned successfully',
      data: {
        id: bookingId,
        _id: bookingId,
        ...updatedBooking,
      },
    });
  } catch (error) {
    console.error('❌ Error assigning doctor:', error);
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get booking status by ID
 * GET /api/bookings/:id
 */
export const getBookingById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const booking = MockDatabaseService.findBookingById(id);

    if (!booking) {
      res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
      return;
    }

    // Add doctor details if doctorId exists
    let bookingWithDoctor = booking;
    if (booking.doctorId) {
      const doctor = MockDatabaseService.findDoctorById(booking.doctorId);
      if (doctor) {
        bookingWithDoctor = { ...booking, doctor };
      }
    }

    res.status(200).json({
      success: true,
      data: {
        id: id,
        _id: id,
        ...bookingWithDoctor,
      },
    });
  } catch (error) {
    console.error('❌ Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Update booking status
 * PATCH /api/bookings/:id/status
 */
export const updateBookingStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, message } = req.body;

    const validStatuses = [
      'pending',
      'assigned',
      'confirmed',
      'completed',
      'cancelled',
    ];
    if (!validStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
      return;
    }

    const booking = MockDatabaseService.updateBooking(id, { status });

    if (!booking) {
      res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
      return;
    }

    // Send WhatsApp notification if message provided
    if (message) {
      await whatsappService.sendStatusUpdate(booking.phone, status, message);
    }

    // Release doctor if booking is completed or cancelled
    if (
      (status === 'completed' || status === 'cancelled') &&
      booking.doctorId
    ) {
      MockDatabaseService.updateDoctorAvailability(booking.doctorId, true);
      console.log(`✅ Doctor ${booking.doctorId} released from booking ${id}`);
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: {
        id: id,
        _id: id,
        ...booking,
      },
    });
  } catch (error) {
    console.error('❌ Error updating booking status:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Get all bookings with pagination
 * GET /api/bookings
 */
export const getAllBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const allBookingsWithIds = MockDatabaseService.getAllBookingsWithIds();

    // Filter by status if provided
    const filteredBookings = status
      ? allBookingsWithIds.filter(({ booking }) => booking.status === status)
      : allBookingsWithIds;

    // Pagination
    const skip = (page - 1) * limit;
    const paginatedBookings = filteredBookings.slice(skip, skip + limit);

    // Add doctor details and format response
    const bookingsWithDetails = paginatedBookings.map(({ id, booking }) => {
      let bookingWithDoctor = booking;
      if (booking.doctorId) {
        const doctor = MockDatabaseService.findDoctorById(booking.doctorId);
        if (doctor) {
          bookingWithDoctor = { ...booking, doctor };
        }
      }
      return {
        id: id,
        _id: id,
        ...bookingWithDoctor,
      };
    });

    res.status(200).json({
      success: true,
      data: bookingsWithDetails,
      pagination: {
        page,
        limit,
        total: filteredBookings.length,
        pages: Math.ceil(filteredBookings.length / limit),
      },
    });
  } catch (error) {
    console.error('❌ Error fetching bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Helper function to calculate estimated arrival time
 */
function calculateEstimatedArrival(travelTimeMinutes: number): string {
  const now = new Date();
  const arrivalTime = new Date(now.getTime() + travelTimeMinutes * 60 * 1000);

  return arrivalTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
