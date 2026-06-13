const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/env');
const errorMiddleware = require('./presentation/middlewares/errorMiddleware');
const { apiLimiter } = require('./presentation/middlewares/rateLimitMiddleware');

// Repositories
const UserRepository = require('./infrastructure/repositories/UserRepository');
const JobRepository = require('./infrastructure/repositories/JobRepository');
const ApplicationRepository = require('./infrastructure/repositories/ApplicationRepository');

// Services
const AuthService = require('./application/use-cases/AuthService');
const JobService = require('./application/use-cases/JobService');
const ApplicationService = require('./application/use-cases/ApplicationService');

// Controllers
const AuthController = require('./presentation/controllers/AuthController');
const JobController = require('./presentation/controllers/JobController');
const ApplicationController = require('./presentation/controllers/ApplicationController');

// Routes
const createAuthRoutes = require('./presentation/routes/authRoutes');
const createJobRoutes = require('./presentation/routes/jobRoutes');
const createApplicationRoutes = require('./presentation/routes/applicationRoutes');
const createChatRoutes = require('./presentation/routes/chatRoutes');

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
        }
    }
}));
app.use(cors({
    origin: (origin, callback) => {
        // In development, allow any origin (e.g. localhost, local IP addresses, different ports)
        if (config.nodeEnv === 'development' || !origin) {
            callback(null, true);
        } else {
            // In production, restrict to config.cors.clientUrl
            callback(null, origin === config.cors.clientUrl);
        }
    },
    credentials: true
}));


// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
if (config.nodeEnv === 'development') {
    app.use(morgan('dev'));
}

// Rate limiting
app.use('/api', apiLimiter);

// Dependency Injection
// Repositories
const userRepository = new UserRepository();
const jobRepository = new JobRepository();
const applicationRepository = new ApplicationRepository();

// Services
const authService = new AuthService(userRepository);
const jobService = new JobService(jobRepository);
const applicationService = new ApplicationService(applicationRepository, jobRepository);

// Controllers
const authController = new AuthController(authService);
const jobController = new JobController(jobService);
const applicationController = new ApplicationController(applicationService);

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', '..')));

// API Routes
app.use('/api/auth', createAuthRoutes(authController));
app.use('/api/jobs', createJobRoutes(jobController));
app.use('/api/applications', createApplicationRoutes(applicationController));
app.use('/api/chat', createChatRoutes());

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// 404 handler - catch all unmatched routes
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handling middleware (must be last)
app.use(errorMiddleware);

module.exports = app;
