export const connectMockDB = async (): Promise<void> => {
  try {
    console.log('✅ Mock database initialized with sample data');
    console.log('📍 Sample doctors loaded for testing');
    console.log('⚠️ Using in-memory storage - data will not persist between restarts');
  } catch (error) {
    console.error('❌ Failed to initialize mock database:', error);
    throw error;
  }
};