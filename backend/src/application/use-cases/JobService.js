const ApiError = require('../../utils/ApiError');
const TimeHelper = require('../../utils/timeHelper');

class JobService {
    constructor(jobRepository) {
        this.jobRepository = jobRepository;
    }

    async getAllJobs(filters, userId) {
        const jobs = await this.jobRepository.findAll(filters, userId);

        // Add time ago formatting
        return jobs.map(job => {
            const jobData = job.toJSON();
            jobData.posted = TimeHelper.getTimeAgo(job.postedAt);
            jobData.applications = job.applicationsCount;
            return jobData;
        });
    }

    async getJobById(jobId, userId) {
        const job = await this.jobRepository.findById(jobId, userId);

        if (!job) {
            throw ApiError.notFound('Job not found');
        }

        const jobData = job.toJSON();
        jobData.posted = TimeHelper.getTimeAgo(job.postedAt);
        jobData.applications = job.applicationsCount;

        return jobData;
    }

    async searchJobs(query, userId) {
        if (!query || query.trim().length === 0) {
            throw ApiError.badRequest('Search query is required');
        }

        const jobs = await this.jobRepository.search(query, userId);

        return jobs.map(job => {
            const jobData = job.toJSON();
            jobData.posted = TimeHelper.getTimeAgo(job.postedAt);
            jobData.applications = job.applicationsCount;
            return jobData;
        });
    }

    async getSimilarJobs(jobId, userId) {
        const job = await this.jobRepository.findById(jobId, userId);

        if (!job) {
            throw ApiError.notFound('Job not found');
        }

        const similarJobs = await this.jobRepository.getSimilarJobs(jobId, userId);

        return similarJobs.map(job => {
            const jobData = job.toJSON();
            jobData.posted = TimeHelper.getTimeAgo(job.postedAt);
            jobData.applications = job.applicationsCount;
            return jobData;
        });
    }

    async toggleFavorite(userId, jobId) {
        // Check if job exists
        const job = await this.jobRepository.findById(jobId, userId);

        if (!job) {
            throw ApiError.notFound('Job not found');
        }

        const result = await this.jobRepository.toggleFavorite(userId, jobId);
        return result;
    }

    async getFavoriteJobs(userId) {
        const jobs = await this.jobRepository.getFavorites(userId);

        return jobs.map(job => {
            const jobData = job.toJSON();
            jobData.posted = TimeHelper.getTimeAgo(job.postedAt);
            jobData.applications = job.applicationsCount;
            return jobData;
        });
    }

    async createJob(jobData) {
        const requiredFields = ['title', 'company', 'location', 'type', 'category', 'experience', 'description'];

        for (const field of requiredFields) {
            if (!jobData[field]) {
                throw ApiError.badRequest(`${field} is required`);
            }
        }

        const job = await this.jobRepository.create(jobData);
        return job.toJSON();
    }

    async updateJob(jobId, jobData) {
        const existingJob = await this.jobRepository.findById(jobId);

        if (!existingJob) {
            throw ApiError.notFound('Job not found');
        }

        const updatedJob = await this.jobRepository.update(jobId, jobData);
        return updatedJob.toJSON();
    }

    async deleteJob(jobId) {
        const job = await this.jobRepository.findById(jobId);

        if (!job) {
            throw ApiError.notFound('Job not found');
        }

        await this.jobRepository.delete(jobId);
        return { message: 'Job deleted successfully' };
    }
}

module.exports = JobService;
