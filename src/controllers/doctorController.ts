import { Request, Response } from 'express';
import { MockDatabaseService } from '../services/mockDatabaseService';
import { GoogleMapsService } from '../services/googleMapsService';

const googleMapsService = new GoogleMapsService();

/**
 * Get available doctors near a location
 * GET /api/doctors/available?latitude=&longitude=&radius=
 */
export const getAvailableDoctors = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { latitude, longitude, radius } = req.query;

    // Validate coordinates
    const lat = parseFloat(latitude as string);
    const lng = parseFloat(longitude as string);
    const searchRadius = parseFloat(radius as string) || 30; // Default 30km

    if (isNaN(lat) || isNaN(lng)) {
      res.status(400).json({
        success: false,
        message: 'Valid latitude and longitude are required',
      });
      return;
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({
        success: false,
        message: 'Invalid coordinates',
      });
      return;
    }

    // Reset availability for testing (ensure doctors are available)
    MockDatabaseService.resetAllDoctorsAvailability();

    // Get all available doctors
    const availableDoctors = MockDatabaseService.findAvailableDoctors();

    if (availableDoctors.length === 0) {
      res.status(200).json({
        success: true,
        data: [],
        message: 'No doctors available at the moment',
      });
      return;
    }

    // Calculate distances and filter by radius
    const doctorsWithDistance = await Promise.all(
      availableDoctors.map(async (doctor) => {
        const distanceResult = await googleMapsService.calculateDistance(
          lat,
          lng,
          doctor.latitude,
          doctor.longitude
        );

        return {
          ...doctor,
          distance: distanceResult.distance,
          travelTime: distanceResult.duration,
          estimatedArrival: calculateEstimatedArrival(distanceResult.duration),
        };
      })
    );

    // Filter doctors within radius and sort by distance
    const nearbyDoctors = doctorsWithDistance
      .filter((doctor) => doctor.distance <= searchRadius)
      .sort((a, b) => a.distance - b.distance);

    res.status(200).json({
      success: true,
      data: nearbyDoctors,
      found: nearbyDoctors.length,
      searchRadius: searchRadius,
    });
  } catch (error) {
    console.error('❌ Error fetching available doctors:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Get all doctors with pagination
 * GET /api/doctors
 */
export const getAllDoctors = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const availability = req.query.availability as string;
    const specialization = req.query.specialization as string;

    const query: any = {};
    if (availability !== undefined) {
      query.availability = availability === 'true';
    }
    if (specialization) {
      query.specialization = new RegExp(specialization, 'i');
    }

    const skip = (page - 1) * limit;

    const allDoctors = MockDatabaseService.getAllDoctors();
    const total = allDoctors.length;

    // Apply filters
    let filteredDoctors = allDoctors;
    if (availability !== undefined) {
      filteredDoctors = filteredDoctors.filter(
        (doctor) => doctor.availability === (availability === 'true')
      );
    }
    if (specialization) {
      filteredDoctors = filteredDoctors.filter((doctor) =>
        doctor.specialization
          ?.toLowerCase()
          .includes(specialization.toLowerCase())
      );
    }

    // Pagination
    const doctors = filteredDoctors.slice(skip, skip + limit);

    res.status(200).json({
      success: true,
      data: doctors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('❌ Error fetching doctors:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Get doctor by ID
 * GET /api/doctors/:id
 */
export const getDoctorById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const doctor = MockDatabaseService.findDoctorById(id);

    if (!doctor) {
      res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    console.error('❌ Error fetching doctor:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

/**
 * Update doctor availability
 * PATCH /api/doctors/:id/availability
 */
export const updateDoctorAvailability = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { availability } = req.body;

    if (typeof availability !== 'boolean') {
      res.status(400).json({
        success: false,
        message: 'Availability must be a boolean value',
      });
      return;
    }

    const doctor = MockDatabaseService.updateDoctorAvailability(
      id,
      availability
    );

    if (!doctor) {
      res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Doctor availability updated successfully',
      data: doctor,
    });
  } catch (error) {
    console.error('❌ Error updating doctor availability:', error);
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
