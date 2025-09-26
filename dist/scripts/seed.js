"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const database_1 = require("../config/database");
const seedData_1 = require("../utils/seedData");
// Load environment variables
dotenv_1.default.config();
/**
 * Standalone script to seed the database
 */
const seedDatabase = async () => {
    try {
        console.log('🚀 Starting database seeding...');
        // Connect to database
        await (0, database_1.connectDB)();
        // Run seeding
        await (0, seedData_1.runSeed)();
        console.log('✅ Database seeding completed. Exiting...');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};
// Run if called directly
if (require.main === module) {
    seedDatabase();
}
