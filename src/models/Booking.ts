import mongoose, { Document, Schema } from 'mongoose';
import { IBooking } from '../types';

export interface IBookingDocument extends IBooking, Document {}

const BookingSchema = new Schema<IBookingDocument>({
  patientName: { 
    type: String, 
    required: true,
    trim: true
  },
  phone: { 
    type: String, 
    required: true,
    trim: true
  },
  address: { 
    type: String, 
    required: true,
    trim: true
  },
  latitude: { 
    type: Number, 
    required: true,
    min: -90,
    max: 90
  },
  longitude: { 
    type: Number, 
    required: true,
    min: -180,
    max: 180
  },
  symptoms: { 
    type: String, 
    required: true,
    trim: true
  },
  status: { 
    type: String, 
    enum: ['pending', 'assigned', 'confirmed', 'completed', 'cancelled'],
    default: 'pending'
  },
  doctorId: { 
    type: String,
    ref: 'Doctor'
  },
  estimatedArrival: { 
    type: String 
  },
  distance: { 
    type: Number,
    min: 0
  },
  travelTime: { 
    type: Number,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient queries
BookingSchema.index({ status: 1 });
BookingSchema.index({ doctorId: 1 });
BookingSchema.index({ createdAt: -1 });
BookingSchema.index({ latitude: 1, longitude: 1 });

// Virtual for location as GeoJSON Point
BookingSchema.virtual('location').get(function() {
  return {
    type: 'Point',
    coordinates: [this.longitude, this.latitude]
  };
});

// Virtual to populate doctor details
BookingSchema.virtual('doctor', {
  ref: 'Doctor',
  localField: 'doctorId',
  foreignField: 'id',
  justOne: true
});

export const Booking = mongoose.model<IBookingDocument>('Booking', BookingSchema);