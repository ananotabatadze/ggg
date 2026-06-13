const IApplicationRepository = require('../../domain/interfaces/IApplicationRepository');
const Application = require('../../domain/entities/Application');
const pool = require('../../config/database');

class ApplicationRepository extends IApplicationRepository {
    async create(applicationData) {
        const { userId, jobId, coverLetter } = applicationData;

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Create application
            const insertQuery = `
                INSERT INTO applications (user_id, job_id, cover_letter, status)
                VALUES ($1, $2, $3, 'pending')
                RETURNING *
            `;

            const insertResult = await client.query(insertQuery, [userId, jobId, coverLetter]);

            // Increment applications count on job
            const updateQuery = `
                UPDATE jobs
                SET applications_count = applications_count + 1
                WHERE id = $1
            `;

            await client.query(updateQuery, [jobId]);

            await client.query('COMMIT');

            const row = insertResult.rows[0];
            return new Application({
                id: row.id,
                userId: row.user_id,
                jobId: row.job_id,
                status: row.status,
                coverLetter: row.cover_letter,
                appliedAt: row.applied_at,
                updatedAt: row.updated_at
            });
        } catch (error) {
            await client.query('ROLLBACK');

            if (error.code === '23505') { // Unique violation
                throw new Error('You have already applied to this job');
            }

            throw error;
        } finally {
            client.release();
        }
    }

    async findById(id) {
        const query = `
            SELECT a.*, j.title as job_title, j.company as job_company
            FROM applications a
            INNER JOIN jobs j ON a.job_id = j.id
            WHERE a.id = $1
        `;

        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return new Application({
            id: row.id,
            userId: row.user_id,
            jobId: row.job_id,
            status: row.status,
            coverLetter: row.cover_letter,
            appliedAt: row.applied_at,
            updatedAt: row.updated_at
        });
    }

    async findByUserId(userId) {
        const query = `
            SELECT a.*, j.title, j.company, j.location, j.type, j.salary
            FROM applications a
            INNER JOIN jobs j ON a.job_id = j.id
            WHERE a.user_id = $1
            ORDER BY a.applied_at DESC
        `;

        const result = await pool.query(query, [userId]);

        return result.rows.map(row => ({
            id: row.id,
            userId: row.user_id,
            jobId: row.job_id,
            status: row.status,
            coverLetter: row.cover_letter,
            appliedAt: row.applied_at,
            updatedAt: row.updated_at,
            job: {
                title: row.title,
                company: row.company,
                location: row.location,
                type: row.type,
                salary: row.salary
            }
        }));
    }

    async findByJobId(jobId) {
        const query = `
            SELECT a.*, u.name as user_name, u.email as user_email
            FROM applications a
            INNER JOIN users u ON a.user_id = u.id
            WHERE a.job_id = $1
            ORDER BY a.applied_at DESC
        `;

        const result = await pool.query(query, [jobId]);

        return result.rows.map(row => ({
            id: row.id,
            userId: row.user_id,
            jobId: row.job_id,
            status: row.status,
            coverLetter: row.cover_letter,
            appliedAt: row.applied_at,
            updatedAt: row.updated_at,
            user: {
                name: row.user_name,
                email: row.user_email
            }
        }));
    }

    async checkExisting(userId, jobId) {
        const query = `
            SELECT id FROM applications
            WHERE user_id = $1 AND job_id = $2
        `;

        const result = await pool.query(query, [userId, jobId]);
        return result.rows.length > 0;
    }

    async updateStatus(id, status) {
        const query = `
            UPDATE applications
            SET status = $1
            WHERE id = $2
            RETURNING *
        `;

        const result = await pool.query(query, [status, id]);

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return new Application({
            id: row.id,
            userId: row.user_id,
            jobId: row.job_id,
            status: row.status,
            coverLetter: row.cover_letter,
            appliedAt: row.applied_at,
            updatedAt: row.updated_at
        });
    }

    async delete(id) {
        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Get job_id before deleting
            const getJobQuery = 'SELECT job_id FROM applications WHERE id = $1';
            const jobResult = await client.query(getJobQuery, [id]);

            if (jobResult.rows.length === 0) {
                await client.query('ROLLBACK');
                return false;
            }

            const jobId = jobResult.rows[0].job_id;

            // Delete application
            const deleteQuery = 'DELETE FROM applications WHERE id = $1';
            await client.query(deleteQuery, [id]);

            // Decrement applications count
            const updateQuery = `
                UPDATE jobs
                SET applications_count = GREATEST(applications_count - 1, 0)
                WHERE id = $1
            `;
            await client.query(updateQuery, [jobId]);

            await client.query('COMMIT');
            return true;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }
}

module.exports = ApplicationRepository;
