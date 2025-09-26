export interface IPatient {
  id?: string;
  name: string;
  phone: string;
  address: string;
  latitude: number;
  longitude: number;
  symptoms: string;
}

export interface IDoctor {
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

export interface IBooking {
  patientName: string;
  phone: string;
  address: string;
  latitude: number;
  longitude: number;
  symptoms: string;
  status: 'pending' | 'assigned' | 'confirmed' | 'completed' | 'cancelled';
  doctorId?: string;
  doctor?: IDoctor;
  estimatedArrival?: string;
  distance?: number;
  travelTime?: number;
  pushToken?: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  address: string;
}

export interface DistanceMatrixResult {
  distance: number; // in kilometers
  duration: number; // in minutes
  status: string;
}

export interface WhatsAppMessage {
  to: string;
  body: string;
  mediaUrl?: string;
}
