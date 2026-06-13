const express = require('express');
const { body } = require('express-validator');
const validate = require('../middlewares/validationMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimitMiddleware');

const createAuthRoutes = (authController) => {
    const router = express.Router();

    // Validation rules
    const registerValidation = [
        body('name')
            .trim()
            .notEmpty().withMessage('Name is required')
            .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
        body('email')
            .trim()
            .notEmpty().withMessage('Email is required')
            .isEmail().withMessage('Please provide a valid email'),
        body('password')
            .notEmpty().withMessage('Password is required')
            .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    ];

    const loginValidation = [
        body('email')
            .trim()
            .notEmpty().withMessage('Email is required')
            .isEmail().withMessage('Please provide a valid email'),
        body('password')
            .notEmpty().withMessage('Password is required')
    ];

    const updateProfileValidation = [
        body('name')
            .optional()
            .trim()
            .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
        body('email')
            .optional()
            .trim()
            .isEmail().withMessage('Please provide a valid email')
    ];

    // Routes
    router.post(
        '/register',
        authLimiter,
        registerValidation,
        validate,
        (req, res, next) => authController.register(req, res, next)
    );

    router.post(
        '/login',
        authLimiter,
        loginValidation,
        validate,
        (req, res, next) => authController.login(req, res, next)
    );

    router.get(
        '/profile',
        authMiddleware,
        (req, res, next) => authController.getProfile(req, res, next)
    );

    router.put(
        '/profile',
        authMiddleware,
        updateProfileValidation,
        validate,
        (req, res, next) => authController.updateProfile(req, res, next)
    );

    return router;
};

module.exports = createAuthRoutes;
