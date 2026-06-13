class JobController {
    constructor(jobService) {
        this.jobService = jobService;
    }

    async getAllJobs(req, res, next) {
        try {
            const filters = {
                category: req.query.category,
                location: req.query.location,
                type: req.query.type,
                experience: req.query.experience,
                search: req.query.search,
                sortBy: req.query.sortBy
            };

            const userId = req.user ? req.user.id : null;
            const jobs = await this.jobService.getAllJobs(filters, userId);

            res.status(200).json({
                success: true,
                count: jobs.length,
                data: jobs
            });
        } catch (error) {
            next(error);
        }
    }

    async getJobById(req, res, next) {
        try {
            const userId = req.user ? req.user.id : null;
            const job = await this.jobService.getJobById(req.params.id, userId);

            res.status(200).json({
                success: true,
                data: job
            });
        } catch (error) {
            next(error);
        }
    }

    async searchJobs(req, res, next) {
        try {
            const { q } = req.query;
            const userId = req.user ? req.user.id : null;
            const jobs = await this.jobService.searchJobs(q, userId);

            res.status(200).json({
                success: true,
                count: jobs.length,
                data: jobs
            });
        } catch (error) {
            next(error);
        }
    }

    async getSimilarJobs(req, res, next) {
        try {
            const userId = req.user ? req.user.id : null;
            const jobs = await this.jobService.getSimilarJobs(req.params.id, userId);

            res.status(200).json({
                success: true,
                count: jobs.length,
                data: jobs
            });
        } catch (error) {
            next(error);
        }
    }

    async toggleFavorite(req, res, next) {
        try {
            const result = await this.jobService.toggleFavorite(req.user.id, req.params.id);

            res.status(200).json({
                success: true,
                message: result.message,
                data: result
            });
        } catch (error) {
            next(error);
        }
    }

    async getFavorites(req, res, next) {
        try {
            const jobs = await this.jobService.getFavoriteJobs(req.user.id);

            res.status(200).json({
                success: true,
                count: jobs.length,
                data: jobs
            });
        } catch (error) {
            next(error);
        }
    }

    async createJob(req, res, next) {
        try {
            const job = await this.jobService.createJob(req.body);

            res.status(201).json({
                success: true,
                message: 'Job created successfully',
                data: job
            });
        } catch (error) {
            next(error);
        }
    }

    async updateJob(req, res, next) {
        try {
            const job = await this.jobService.updateJob(req.params.id, req.body);

            res.status(200).json({
                success: true,
                message: 'Job updated successfully',
                data: job
            });
        } catch (error) {
            next(error);
        }
    }

    async deleteJob(req, res, next) {
        try {
            await this.jobService.deleteJob(req.params.id);

            res.status(200).json({
                success: true,
                message: 'Job deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = JobController;
