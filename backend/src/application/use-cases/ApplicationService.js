const ApiError = require('../../utils/ApiError');
const TimeHelper = require('../../utils/timeHelper');

class ApplicationService {
    constructor(applicationRepository, jobRepository) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
    }

    async createApplication(userId, applicationData) {
        const { jobId, coverLetter } = applicationData;

        if (!jobId) {
            throw ApiError.badRequest('Job ID is required');
        }

        // Check if job exists
        const job = await this.jobRepository.findById(jobId);
        if (!job) {
            throw ApiError.notFound('Job not found');
        }

        // Check if already applied
        const hasApplied = await this.applicationRepository.checkExisting(userId, jobId);
        if (hasApplied) {
            throw ApiError.conflict('You have already applied to this job');
        }

        const application = await this.applicationRepository.create({
            userId,
            jobId,
            coverLetter
        });

        return application.toJSON();
    }

    async getUserApplications(userId) {
        const applications = await this.applicationRepository.findByUserId(userId);

        return applications.map(app => ({
            ...app,
            appliedAgo: TimeHelper.getTimeAgo(app.appliedAt)
        }));
    }

    async getApplicationById(applicationId, userId) {
        const application = await this.applicationRepository.findById(applicationId);

        if (!application) {
            throw ApiError.notFound('Application not found');
        }

        // Check if user owns this application
        if (application.userId !== userId) {
            throw ApiError.forbidden('You do not have permission to view this application');
        }

        return application.toJSON();
    }

    async updateApplicationStatus(applicationId, status) {
        const validStatuses = ['pending', 'reviewed', 'accepted', 'rejected'];

        if (!validStatuses.includes(status)) {
            throw ApiError.badRequest('Invalid status');
        }

        const application = await this.applicationRepository.findById(applicationId);

        if (!application) {
            throw ApiError.notFound('Application not found');
        }

        const updatedApplication = await this.applicationRepository.updateStatus(applicationId, status);

        return updatedApplication.toJSON();
    }

    async deleteApplication(applicationId, userId) {
        const application = await this.applicationRepository.findById(applicationId);

        if (!application) {
            throw ApiError.notFound('Application not found');
        }

        // Check if user owns this application
        if (application.userId !== userId) {
            throw ApiError.forbidden('You do not have permission to delete this application');
        }

        await this.applicationRepository.delete(applicationId);

        return { message: 'Application withdrawn successfully' };
    }

    async checkApplicationStatus(userId, jobId) {
        const hasApplied = await this.applicationRepository.checkExisting(userId, jobId);

        return {
            hasApplied,
            message: hasApplied ? 'Already applied' : 'Not applied'
        };
    }
}

module.exports = ApplicationService;
