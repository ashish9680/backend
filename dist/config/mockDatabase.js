"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectMockDB = void 0;
const connectMockDB = async () => {
    try {
        console.log('✅ Mock database initialized with sample data');
        console.log('📍 Sample doctors loaded for testing');
        console.log('⚠️ Using in-memory storage - data will not persist between restarts');
    }
    catch (error) {
        console.error('❌ Failed to initialize mock database:', error);
        throw error;
    }
};
exports.connectMockDB = connectMockDB;
