"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
// import { connectDB } from './config/database';
const mockDatabase_1 = require("./config/mockDatabase");
const routes_1 = __importDefault(require("./routes"));
const errorHandler_1 = require("./middleware/errorHandler");
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Security middleware
app.use((0, helmet_1.default)());
// CORS configuration
app.use((0, cors_1.default)({
    origin: process.env.NODE_ENV === 'production'
        ? process.env.FRONTEND_URL
        : [
            'http://localhost:3000',
            'http://localhost:8081',
            'http://10.0.2.2:3000',
        ],
    credentials: true,
}));
// Body parsing middleware
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use((0, morgan_1.default)('dev'));
}
else {
    app.use((0, morgan_1.default)('combined'));
}
// Request logging for debugging
app.use((req, res, next) => {
    const logData = {};
    // Only log body if it exists and has properties
    if (req.body &&
        typeof req.body === 'object' &&
        Object.keys(req.body).length > 0) {
        logData.body = req.body;
    }
    // Only log query if it exists and has properties
    if (req.query &&
        typeof req.query === 'object' &&
        Object.keys(req.query).length > 0) {
        logData.query = req.query;
    }
    console.log(`📡 ${req.method} ${req.path}`, Object.keys(logData).length > 0 ? logData : '');
    next();
});
// Root endpoint
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Doctor Booking API Server',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
    });
});
// API routes
app.use('/api', routes_1.default);
// Error handling middleware
app.use(errorHandler_1.notFound);
app.use(errorHandler_1.errorHandler);
// Start server
const startServer = async () => {
    try {
        // Connect to mock database for demonstration
        await (0, mockDatabase_1.connectMockDB)();
        // Start listening
        app.listen(PORT, () => {
            console.log(`🚀 Doctor Booking Server running on port ${PORT}`);
            console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`🔗 API URL: http://localhost:${PORT}/api`);
            console.log(`💊 Health Check: http://localhost:${PORT}/api/health`);
            // Log available routes
            console.log('\n📋 Available API Endpoints:');
            console.log('   GET    /api/health');
            console.log('   POST   /api/bookings');
            console.log('   GET    /api/bookings');
            console.log('   GET    /api/bookings/:id');
            console.log('   PATCH  /api/bookings/:id/status');
            console.log('   POST   /api/assign-doctor');
            console.log('   GET    /api/doctors/available');
            console.log('   GET    /api/doctors');
            console.log('   GET    /api/doctors/:id');
            console.log('   PATCH  /api/doctors/:id/availability');
        });
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};
// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Promise Rejection:', err.message);
    console.log('Shutting down server...');
    process.exit(1);
});
// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err.message);
    console.log('Shutting down server...');
    process.exit(1);
});
// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('👋 SIGTERM received. Shutting down gracefully...');
    process.exit(0);
});
process.on('SIGINT', () => {
    console.log('👋 SIGINT received. Shutting down gracefully...');
    process.exit(0);
});
// Start the server
startServer();
exports.default = app;
