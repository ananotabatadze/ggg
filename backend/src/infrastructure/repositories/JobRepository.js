
const IJobRepository = require('../../domain/interfaces/IJobRepository');
const Job = require('../../domain/entities/Job');
const pool = require('../../config/database');

class JobRepository extends IJobRepository {
    async create(jobData) {
        const {
            title, company, location, type, category, experience, salary,
            description, fullDescription, requirements, benefits, companyInfo
        } = jobData;

        const query = `
            INSERT INTO jobs (
                title, company, location, type, category, experience, salary,
                description, full_description, requirements, benefits, company_info
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `;

        const values = [
            title, company, location, type, category, experience, salary,
            description, fullDescription, requirements, benefits, companyInfo
        ];

        const result = await pool.query(query, values);
        return this._mapRowToJob(result.rows[0]);
    }

    async findAll(filters = {}, userId = null) {
        let query = `
            SELECT j.*,
                   CASE WHEN f.id IS NOT NULL THEN true ELSE false END as is_favorite
            FROM jobs j
            LEFT JOIN favorites f ON j.id = f.job_id AND f.user_id = $1
            WHERE 1=1
        `;

        const values = [userId];
        let paramCount = 1;

        // Apply filters
        if (filters.category) {
            paramCount++;
            query += ` AND j.category = $${paramCount}`;
            values.push(filters.category);
        }

        if (filters.location) {
            paramCount++;
            query += ` AND j.location = $${paramCount}`;
            values.push(filters.location);
        }

        if (filters.type) {
            paramCount++;
            query += ` AND j.type = $${paramCount}`;
            values.push(filters.type);
        }

        if (filters.experience) {
            paramCount++;
            query += ` AND j.experience = $${paramCount}`;
            values.push(filters.experience);
        }

        if (filters.search) {
            paramCount++;
            query += ` AND (
                LOWER(j.title) LIKE LOWER($${paramCount}) OR
                LOWER(j.company) LIKE LOWER($${paramCount}) OR
                LOWER(j.description) LIKE LOWER($${paramCount})
            )`;
            values.push(`%${filters.search}%`);
        }

        // Sorting
        if (filters.sortBy === 'salary-high') {
            query += ` ORDER BY j.salary DESC`;
        } else if (filters.sortBy === 'salary-low') {
            query += ` ORDER BY j.salary ASC`;
        } else if (filters.sortBy === 'relevant') {
            query += ` ORDER BY j.applications_count ASC`;
        } else {
            query += ` ORDER BY j.posted_at DESC`;
        }

        const result = await pool.query(query, values);
        return result.rows.map(row => this._mapRowToJob(row));
    }

    async findById(id, userId = null) {
        const query = `
            SELECT j.*,
                   CASE WHEN f.id IS NOT NULL THEN true ELSE false END as is_favorite
            FROM jobs j
            LEFT JOIN favorites f ON j.id = f.job_id AND f.user_id = $2
            WHERE j.id = $1
        `;

        const result = await pool.query(query, [id, userId]);

        if (result.rows.length === 0) {
            return null;
        }

        return this._mapRowToJob(result.rows[0]);
    }

    async update(id, jobData) {
        const {
            title, company, location, type, category, experience, salary,
            description, fullDescription, requirements, benefits, companyInfo
        } = jobData;

        const query = `
            UPDATE jobs
            SET
                title = COALESCE($1, title),
                company = COALESCE($2, company),
                location = COALESCE($3, location),
                type = COALESCE($4, type),
                category = COALESCE($5, category),
                experience = COALESCE($6, experience),
                salary = COALESCE($7, salary),
                description = COALESCE($8, description),
                full_description = COALESCE($9, full_description),
                requirements = COALESCE($10, requirements),
                benefits = COALESCE($11, benefits),
                company_info = COALESCE($12, company_info)
            WHERE id = $13
            RETURNING *
        `;

        const values = [
            title, company, location, type, category, experience, salary,
            description, fullDescription, requirements, benefits, companyInfo, id
        ];

        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return null;
        }

        return this._mapRowToJob(result.rows[0]);
    }

    async delete(id) {
        const query = 'DELETE FROM jobs WHERE id = $1 RETURNING id';
        const result = await pool.query(query, [id]);
        return result.rows.length > 0;
    }

    async search(searchQuery, userId = null) {
        const query = `
            SELECT j.*,
                   CASE WHEN f.id IS NOT NULL THEN true ELSE false END as is_favorite
            FROM jobs j
            LEFT JOIN favorites f ON j.id = f.job_id AND f.user_id = $2
            WHERE
                LOWER(j.title) LIKE LOWER($1) OR
                LOWER(j.company) LIKE LOWER($1) OR
                LOWER(j.description) LIKE LOWER($1) OR
                LOWER(j.category) LIKE LOWER($1)
            ORDER BY j.posted_at DESC
        `;

        const result = await pool.query(query, [`%${searchQuery}%`, userId]);
        return result.rows.map(row => this._mapRowToJob(row));
    }

    async getSimilarJobs(jobId, userId = null) {
        const query = `
            SELECT j2.*,
                   CASE WHEN f.id IS NOT NULL THEN true ELSE false END as is_favorite
            FROM jobs j1
            INNER JOIN jobs j2 ON (j1.category = j2.category OR j1.location = j2.location)
            LEFT JOIN favorites f ON j2.id = f.job_id AND f.user_id = $2
            WHERE j1.id = $1 AND j2.id != $1
            ORDER BY
                CASE WHEN j1.category = j2.category THEN 1 ELSE 2 END,
                j2.posted_at DESC
            LIMIT 6
        `;

        const result = await pool.query(query, [jobId, userId]);
        return result.rows.map(row => this._mapRowToJob(row));
    }

    async toggleFavorite(userId, jobId) {
        // Check if already favorited
        const checkQuery = 'SELECT id FROM favorites WHERE user_id = $1 AND job_id = $2';
        const checkResult = await pool.query(checkQuery, [userId, jobId]);

        if (checkResult.rows.length > 0) {
            // Remove favorite
            const deleteQuery = 'DELETE FROM favorites WHERE user_id = $1 AND job_id = $2';
            await pool.query(deleteQuery, [userId, jobId]);
            return { isFavorite: false, message: 'Removed from favorites' };
        } else {
            // Add favorite
            const insertQuery = 'INSERT INTO favorites (user_id, job_id) VALUES ($1, $2)';
            await pool.query(insertQuery, [userId, jobId]);
            return { isFavorite: true, message: 'Added to favorites' };
        }
    }

    async getFavorites(userId) {
        const query = `
            SELECT j.*, true as is_favorite
            FROM jobs j
            INNER JOIN favorites f ON j.id = f.job_id
            WHERE f.user_id = $1
            ORDER BY f.created_at DESC
        `;

        const result = await pool.query(query, [userId]);
        return result.rows.map(row => this._mapRowToJob(row));
    }

    _mapRowToJob(row) {
        return new Job({
            id: row.id,
            title: row.title,
            company: row.company,
            location: row.location,
            type: row.type,
            category: row.category,
            experience: row.experience,
            salary: row.salary,
            description: row.description,
            fullDescription: row.full_description,
            requirements: row.requirements,
            benefits: row.benefits,
            companyInfo: row.company_info,
            applicationsCount: row.applications_count,
            postedAt: row.posted_at,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            isFavorite: row.is_favorite || false
        });
    }
}

module.exports = JobRepository;
