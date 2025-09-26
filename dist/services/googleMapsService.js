"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleMapsService = void 0;
const axios_1 = __importDefault(require("axios"));
class GoogleMapsService {
    constructor() {
        this.apiKey = process.env.GOOGLE_MAPS_API_KEY || '';
        if (!this.apiKey) {
            console.warn('⚠️ Google Maps API key not found. Distance calculations will use fallback.');
        }
    }
    /**
     * Calculate distance and travel time between two points using Google Distance Matrix API
     */
    async calculateDistance(originLat, originLng, destLat, destLng) {
        try {
            if (!this.apiKey) {
                // Fallback to Haversine formula if no API key
                return this.calculateHaversineDistance(originLat, originLng, destLat, destLng);
            }
            const url = 'https://maps.googleapis.com/maps/api/distancematrix/json';
            const params = {
                origins: `${originLat},${originLng}`,
                destinations: `${destLat},${destLng}`,
                units: 'metric',
                mode: 'driving',
                key: this.apiKey
            };
            const response = await axios_1.default.get(url, { params });
            const data = response.data;
            if (data.status === 'OK' && data.rows[0]?.elements[0]?.status === 'OK') {
                const element = data.rows[0].elements[0];
                return {
                    distance: element.distance.value / 1000, // Convert to kilometers
                    duration: element.duration.value / 60, // Convert to minutes
                    status: 'OK'
                };
            }
            else {
                console.warn('Google Distance Matrix API error:', data.status);
                return this.calculateHaversineDistance(originLat, originLng, destLat, destLng);
            }
        }
        catch (error) {
            console.error('Error calculating distance:', error);
            return this.calculateHaversineDistance(originLat, originLng, destLat, destLng);
        }
    }
    /**
     * Fallback distance calculation using Haversine formula
     */
    calculateHaversineDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Radius of Earth in kilometers
        const dLat = this.toRadians(lat2 - lat1);
        const dLon = this.toRadians(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;
        // Estimate travel time based on average speed (40 km/h in urban areas)
        const estimatedDuration = (distance / 40) * 60; // minutes
        return {
            distance,
            duration: estimatedDuration,
            status: 'OK'
        };
    }
    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }
    /**
     * Find nearest available doctors within specified radius
     */
    async findNearbyDoctors(patientLat, patientLng, maxDistanceKm = 30) {
        // This will be implemented with the doctor assignment logic
        // For now, return empty array as placeholder
        return [];
    }
    /**
     * Reverse geocode coordinates to get address
     */
    async reverseGeocode(latitude, longitude) {
        try {
            if (!this.apiKey) {
                return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
            }
            const url = 'https://maps.googleapis.com/maps/api/geocode/json';
            const params = {
                latlng: `${latitude},${longitude}`,
                key: this.apiKey
            };
            const response = await axios_1.default.get(url, { params });
            const data = response.data;
            if (data.status === 'OK' && data.results.length > 0) {
                return data.results[0].formatted_address;
            }
            return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        }
        catch (error) {
            console.error('Error reverse geocoding:', error);
            return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        }
    }
}
exports.GoogleMapsService = GoogleMapsService;
