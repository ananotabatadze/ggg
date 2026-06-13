const JwtHelper = require('../../utils/jwtHelper');
const ApiError = require('../../utils/ApiError');

const authMiddleware = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw ApiError.unauthorized('No token provided');
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Verify token
        const decoded = JwtHelper.verify(token);

        // Attach user info to request
        req.user = {
            id: decoded.id,
            email: decoded.email
        };

        next();
    } catch (error) {
        if (error.message === 'Invalid or expired token') {
            return next(ApiError.unauthorized('Invalid or expired token'));
        }
        next(error);
    }
};

module.exports = authMiddleware;
