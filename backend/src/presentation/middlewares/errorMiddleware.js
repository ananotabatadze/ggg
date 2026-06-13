const ApiError = require('../../utils/ApiError');

const errorMiddleware = (err, req, res, next) => {
    console.error('Error:', err);

    // Handle ApiError
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message
        });
    }

    // Handle validation errors
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Validation Error',
            errors: err.errors
        });
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token expired'
        });
    }

    // Handle PostgreSQL errors
    if (err.code) {
        switch (err.code) {
            case '23505': // Unique violation
                return res.status(409).json({
                    success: false,
                    message: 'Resource already exists'
                });
            case '23503': // Foreign key violation
                return res.status(400).json({
                    success: false,
                    message: 'Related resource not found'
                });
            case '23502': // Not null violation
                return res.status(400).json({
                    success: false,
                    message: 'Required field is missing'
                });
            default:
                break;
        }
    }

    // Default error
    res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message
    });
};

module.exports = errorMiddleware;
