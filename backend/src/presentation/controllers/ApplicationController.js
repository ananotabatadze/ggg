class ApplicationController {
    constructor(applicationService) {
        this.applicationService = applicationService;
    }

    async createApplication(req, res, next) {
        try {
            const application = await this.applicationService.createApplication(
                req.user.id,
                req.body
            );

            res.status(201).json({
                success: true,
                message: 'Application submitted successfully',
                data: application
            });
        } catch (error) {
            next(error);
        }
    }

    async getUserApplications(req, res, next) {
        try {
            const applications = await this.applicationService.getUserApplications(req.user.id);

            res.status(200).json({
                success: true,
                count: applications.length,
                data: applications
            });
        } catch (error) {
            next(error);
        }
    }

    async getApplicationById(req, res, next) {
        try {
            const application = await this.applicationService.getApplicationById(
                req.params.id,
                req.user.id
            );

            res.status(200).json({
                success: true,
                data: application
            });
        } catch (error) {
            next(error);
        }
    }

    async checkApplicationStatus(req, res, next) {
        try {
            const status = await this.applicationService.checkApplicationStatus(
                req.user.id,
                req.params.jobId
            );

            res.status(200).json({
                success: true,
                data: status
            });
        } catch (error) {
            next(error);
        }
    }

    async updateApplicationStatus(req, res, next) {
        try {
            const { status } = req.body;
            const application = await this.applicationService.updateApplicationStatus(
                req.params.id,
                status
            );

            res.status(200).json({
                success: true,
                message: 'Application status updated',
                data: application
            });
        } catch (error) {
            next(error);
        }
    }

    async deleteApplication(req, res, next) {
        try {
            const result = await this.applicationService.deleteApplication(
                req.params.id,
                req.user.id
            );

            res.status(200).json({
                success: true,
                message: result.message
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = ApplicationController;
