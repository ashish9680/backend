import dotenv from 'dotenv';
import { connectDB } from '../config/database';
import { runSeed } from '../utils/seedData';

// Load environment variables
dotenv.config();

/**
 * Standalone script to seed the database
 */
const seedDatabase = async (): Promise<void> => {
  try {
    console.log('🚀 Starting database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Run seeding
    await runSeed();
    
    console.log('✅ Database seeding completed. Exiting...');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}