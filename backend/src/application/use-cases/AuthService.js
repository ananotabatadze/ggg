const PasswordHelper = require('../../utils/passwordHelper');
const JwtHelper = require('../../utils/jwtHelper');
const ApiError = require('../../utils/ApiError');

class AuthService {
    constructor(userRepository) {
        this.userRepository = userRepository;
    }

    async register(userData) {
        const { name, email, password } = userData;

        // Validate input
        if (!name || !email || !password) {
            throw ApiError.badRequest('Name, email, and password are required');
        }

        if (password.length < 8) {
            throw ApiError.badRequest('Password must be at least 8 characters long');
        }

        // Check if user already exists
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
            throw ApiError.conflict('Email already registered');
        }

        // Hash password
        const hashedPassword = await PasswordHelper.hash(password);

        // Create user
        const user = await this.userRepository.create({
            name,
            email,
            password: hashedPassword
        });

        // Generate token
        const token = JwtHelper.generate({
            id: user.id,
            email: user.email
        });

        return {
            user: user.toJSON(),
            token
        };
    }

    async login(credentials) {
        const { email, password } = credentials;

        // Validate input
        if (!email || !password) {
            throw ApiError.badRequest('Email and password are required');
        }

        // Find user
        const user = await this.userRepository.findByEmail(email);
        if (!user) {
            throw ApiError.unauthorized('Invalid email or password');
        }

        // Verify password
        const isPasswordValid = await PasswordHelper.compare(password, user.password);
        if (!isPasswordValid) {
            throw ApiError.unauthorized('Invalid email or password');
        }

        // Generate token
        const token = JwtHelper.generate({
            id: user.id,
            email: user.email
        });

        return {
            user: user.toJSON(),
            token
        };
    }

    async getProfile(userId) {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw ApiError.notFound('User not found');
        }

        return user.toJSON();
    }

    async updateProfile(userId, updateData) {
        const user = await this.userRepository.findById(userId);

        if (!user) {
            throw ApiError.notFound('User not found');
        }

        const updatedUser = await this.userRepository.update(userId, updateData);

        return updatedUser.toJSON();
    }
}

module.exports = AuthService;
