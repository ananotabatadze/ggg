const { validationResult } = require('express-validator');
const ApiError = require('../../utils/ApiError');

const validate = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(error => ({
            field: error.path,
            message: error.msg
        }));

        throw ApiError.badRequest('Validation failed', errorMessages);
    }

    next();
};

module.exports = validate;
