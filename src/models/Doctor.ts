import mongoose, { Document, Schema } from 'mongoose';
import { IDoctor } from '../types';

export interface IDoctorDocument extends Document {
  id: string;
  name: string;
  specialization: string;
  latitude: number;
  longitude: number;
  availability: boolean;
  rating?: number;
  experience?: number;
  phone?: string;
  email?: string;
}

const DoctorSchema = new Schema<IDoctorDocument>({
  id: { 
    type: String, 
    required: true, 
    unique: true 
  },
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  specialization: { 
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
  availability: { 
    type: Boolean, 
    default: true 
  },
  rating: { 
    type: Number, 
    min: 0, 
    max: 5,
    default: 4.5
  },
  experience: { 
    type: Number, 
    min: 0,
    default: 5
  },
  phone: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for geospatial queries
DoctorSchema.index({ latitude: 1, longitude: 1 });
DoctorSchema.index({ availability: 1 });
DoctorSchema.index({ specialization: 1 });

// Virtual for location as GeoJSON Point
DoctorSchema.virtual('location').get(function() {
  return {
    type: 'Point',
    coordinates: [this.longitude, this.latitude]
  };
});

export const Doctor = mongoose.model<IDoctorDocument>('Doctor', DoctorSchema);