const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validationMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');

const createJobRoutes = (jobController) => {
    const router = express.Router();

    // Validation rules
    const createJobValidation = [
        body('title').trim().notEmpty().withMessage('Title is required'),
        body('company').trim().notEmpty().withMessage('Company is required'),
        body('location').trim().notEmpty().withMessage('Location is required'),
        body('type').trim().notEmpty().withMessage('Type is required')
            .isIn(['Full-time', 'Part-time', 'Contract', 'Remote']).withMessage('Invalid job type'),
        body('category').trim().notEmpty().withMessage('Category is required'),
        body('experience').trim().notEmpty().withMessage('Experience is required')
            .isIn(['Entry', 'Mid', 'Senior']).withMessage('Invalid experience level'),
        body('description').trim().notEmpty().withMessage('Description is required')
    ];

    const idValidation = [
        param('id').isInt({ min: 1 }).withMessage('Invalid job ID')
    ];

    // Public routes (no auth required, but userId is optional)
    router.get(
        '/',
        (req, res, next) => jobController.getAllJobs(req, res, next)
    );

    router.get(
        '/search',
        (req, res, next) => jobController.searchJobs(req, res, next)
    );

    router.get(
        '/:id',
        idValidation,
        validate,
        (req, res, next) => jobController.getJobById(req, res, next)
    );

    router.get(
        '/:id/similar',
        idValidation,
        validate,
        (req, res, next) => jobController.getSimilarJobs(req, res, next)
    );

    // Protected routes (auth required)
    router.post(
        '/:id/favorite',
        authMiddleware,
        idValidation,
        validate,
        (req, res, next) => jobController.toggleFavorite(req, res, next)
    );

    router.get(
        '/favorites/all',
        authMiddleware,
        (req, res, next) => jobController.getFavorites(req, res, next)
    );

    router.post(
        '/',
        authMiddleware,
        createJobValidation,
        validate,
        (req, res, next) => jobController.createJob(req, res, next)
    );

    router.put(
        '/:id',
        authMiddleware,
        idValidation,
        validate,
        (req, res, next) => jobController.updateJob(req, res, next)
    );

    router.delete(
        '/:id',
        authMiddleware,
        idValidation,
        validate,
        (req, res, next) => jobController.deleteJob(req, res, next)
    );

    return router;
};

module.exports = createJobRoutes;
