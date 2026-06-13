/**
 * Job Repository Interface
 * Defines the contract for job data operations
 */
class IJobRepository {
    async create(jobData) {
        throw new Error('Method not implemented');
    }

    async findAll(filters, userId) {
        throw new Error('Method not implemented');
    }

    async findById(id, userId) {
        throw new Error('Method not implemented');
    }

    async update(id, jobData) {
        throw new Error('Method not implemented');
    }

    async delete(id) {
        throw new Error('Method not implemented');
    }

    async search(query, userId) {
        throw new Error('Method not implemented');
    }

    async getSimilarJobs(jobId, userId) {
        throw new Error('Method not implemented');
    }

    async toggleFavorite(userId, jobId) {
        throw new Error('Method not implemented');
    }

    async getFavorites(userId) {
        throw new Error('Method not implemented');
    }
}

module.exports = IJobRepository;
