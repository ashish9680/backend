"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runSeed = exports.seedDoctors = void 0;
const Doctor_1 = require("../models/Doctor");
/**
 * Sample doctors data for seeding the database
 */
const sampleDoctors = [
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
        email: 'sarah.johnson@callmydoctor.com'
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
        email: 'michael.chen@callmydoctor.com'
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
        email: 'emily.rodriguez@callmydoctor.com'
    },
    {
        id: 'doc_004',
        name: 'Dr. David Kim',
        specialization: 'Internal Medicine',
        latitude: 37.7749,
        longitude: -122.4194,
        availability: false,
        rating: 4.6,
        experience: 15,
        phone: '+1234567893',
        email: 'david.kim@callmydoctor.com'
    },
    {
        id: 'doc_005',
        name: 'Dr. Jessica Williams',
        specialization: 'Cardiology',
        latitude: 37.7649,
        longitude: -122.4294,
        availability: true,
        rating: 4.9,
        experience: 10,
        phone: '+1234567894',
        email: 'jessica.williams@callmydoctor.com'
    },
    {
        id: 'doc_006',
        name: 'Dr. Ahmed Hassan',
        specialization: 'Dermatology',
        latitude: 37.8049,
        longitude: -122.3994,
        availability: true,
        rating: 4.5,
        experience: 7,
        phone: '+1234567895',
        email: 'ahmed.hassan@callmydoctor.com'
    },
    {
        id: 'doc_007',
        name: 'Dr. Lisa Thompson',
        specialization: 'Family Medicine',
        latitude: 37.7549,
        longitude: -122.4394,
        availability: true,
        rating: 4.8,
        experience: 9,
        phone: '+1234567896',
        email: 'lisa.thompson@callmydoctor.com'
    },
    {
        id: 'doc_008',
        name: 'Dr. Robert Martinez',
        specialization: 'Orthopedics',
        latitude: 37.8149,
        longitude: -122.3894,
        availability: false,
        rating: 4.7,
        experience: 14,
        phone: '+1234567897',
        email: 'robert.martinez@callmydoctor.com'
    }
];
/**
 * Seed the database with sample doctors
 */
const seedDoctors = async () => {
    try {
        console.log('🌱 Seeding database with sample doctors...');
        // Clear existing doctors
        await Doctor_1.Doctor.deleteMany({});
        console.log('🗑️ Cleared existing doctors');
        // Insert sample doctors
        const insertedDoctors = await Doctor_1.Doctor.insertMany(sampleDoctors);
        console.log(`✅ Inserted ${insertedDoctors.length} sample doctors`);
        console.log('📍 Available doctors by location:');
        insertedDoctors.forEach(doctor => {
            console.log(`   ${doctor.name} (${doctor.specialization}) - ${doctor.availability ? '✅ Available' : '❌ Unavailable'}`);
            console.log(`     📍 ${doctor.latitude}, ${doctor.longitude}`);
        });
    }
    catch (error) {
        console.error('❌ Error seeding doctors:', error);
        throw error;
    }
};
exports.seedDoctors = seedDoctors;
/**
 * Function to run the seeding process
 */
const runSeed = async () => {
    try {
        await (0, exports.seedDoctors)();
        console.log('✅ Database seeding completed successfully');
    }
    catch (error) {
        console.error('❌ Database seeding failed:', error);
        process.exit(1);
    }
};
exports.runSeed = runSeed;
