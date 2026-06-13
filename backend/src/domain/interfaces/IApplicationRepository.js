/**
 * Application Repository Interface
 * Defines the contract for application data operations
 */
class IApplicationRepository {
    async create(applicationData) {
        throw new Error('Method not implemented');
    }

    async findById(id) {
        throw new Error('Method not implemented');
    }

    async findByUserId(userId) {
        throw new Error('Method not implemented');
    }

    async findByJobId(jobId) {
        throw new Error('Method not implemented');
    }

    async checkExisting(userId, jobId) {
        throw new Error('Method not implemented');
    }

    async updateStatus(id, status) {
        throw new Error('Method not implemented');
    }

    async delete(id) {
        throw new Error('Method not implemented');
    }
}

module.exports = IApplicationRepository;
