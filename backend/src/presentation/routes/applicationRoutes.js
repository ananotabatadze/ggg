const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middlewares/validationMiddleware');
const authMiddleware = require('../middlewares/authMiddleware');

const createApplicationRoutes = (applicationController) => {
    const router = express.Router();

    // All application routes require authentication
    router.use(authMiddleware);

    // Validation rules
    const createApplicationValidation = [
        body('jobId').isInt({ min: 1 }).withMessage('Valid job ID is required'),
        body('coverLetter').optional().trim()
    ];

    const idValidation = [
        param('id').isInt({ min: 1 }).withMessage('Invalid application ID')
    ];

    const jobIdValidation = [
        param('jobId').isInt({ min: 1 }).withMessage('Invalid job ID')
    ];

    const statusValidation = [
        body('status')
            .notEmpty().withMessage('Status is required')
            .isIn(['pending', 'reviewed', 'accepted', 'rejected'])
            .withMessage('Invalid status')
    ];

    // Routes
    router.post(
        '/',
        createApplicationValidation,
        validate,
        (req, res, next) => applicationController.createApplication(req, res, next)
    );

    router.get(
        '/',
        (req, res, next) => applicationController.getUserApplications(req, res, next)
    );

    router.get(
        '/:id',
        idValidation,
        validate,
        (req, res, next) => applicationController.getApplicationById(req, res, next)
    );

    router.get(
        '/check/:jobId',
        jobIdValidation,
        validate,
        (req, res, next) => applicationController.checkApplicationStatus(req, res, next)
    );

    router.patch(
        '/:id/status',
        idValidation,
        statusValidation,
        validate,
        (req, res, next) => applicationController.updateApplicationStatus(req, res, next)
    );

    router.delete(
        '/:id',
        idValidation,
        validate,
        (req, res, next) => applicationController.deleteApplication(req, res, next)
    );

    return router;
};

module.exports = createApplicationRoutes;
