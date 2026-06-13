const jwt = require('jsonwebtoken');
const config = require('../config/env');

class JwtHelper {
    static generate(payload) {
        return jwt.sign(payload, config.jwt.secret, {
            expiresIn: config.jwt.expiresIn
        });
    }

    static verify(token) {
        try {
            return jwt.verify(token, config.jwt.secret);
        } catch (error) {
            throw new Error('Invalid or expired token');
        }
    }

    static decode(token) {
        return jwt.decode(token);
    }
}

module.exports = JwtHelper;
