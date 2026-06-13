class Application {
    constructor({
        id,
        userId,
        jobId,
        status,
        coverLetter,
        appliedAt,
        updatedAt
    }) {
        this.id = id;
        this.userId = userId;
        this.jobId = jobId;
        this.status = status;
        this.coverLetter = coverLetter;
        this.appliedAt = appliedAt;
        this.updatedAt = updatedAt;
    }

    toJSON() {
        return {
            id: this.id,
            userId: this.userId,
            jobId: this.jobId,
            status: this.status,
            coverLetter: this.coverLetter,
            appliedAt: this.appliedAt,
            updatedAt: this.updatedAt
        };
    }
}

module.exports = Application;
