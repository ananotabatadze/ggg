const IUserRepository = require('../../domain/interfaces/IUserRepository');
const User = require('../../domain/entities/User');
const pool = require('../../config/database');

class UserRepository extends IUserRepository {
    async create(userData) {
        const { name, email, password } = userData;

        const query = `
            INSERT INTO users (name, email, password)
            VALUES ($1, $2, $3)
            RETURNING id, name, email, created_at, updated_at
        `;

        const values = [name, email, password];

        try {
            const result = await pool.query(query, values);
            const row = result.rows[0];

            return new User({
                id: row.id,
                name: row.name,
                email: row.email,
                password: password,
                createdAt: row.created_at,
                updatedAt: row.updated_at
            });
        } catch (error) {
            if (error.code === '23505') { // Unique violation
                throw new Error('Email already exists');
            }
            throw error;
        }
    }

    async findById(id) {
        const query = `
            SELECT id, name, email, password, created_at, updated_at
            FROM users
            WHERE id = $1
        `;

        const result = await pool.query(query, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return new User({
            id: row.id,
            name: row.name,
            email: row.email,
            password: row.password,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        });
    }

    async findByEmail(email) {
        const query = `
            SELECT id, name, email, password, created_at, updated_at
            FROM users
            WHERE email = $1
        `;

        const result = await pool.query(query, [email]);

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return new User({
            id: row.id,
            name: row.name,
            email: row.email,
            password: row.password,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        });
    }

    async update(id, userData) {
        const { name, email } = userData;

        const query = `
            UPDATE users
            SET name = COALESCE($1, name),
                email = COALESCE($2, email)
            WHERE id = $3
            RETURNING id, name, email, created_at, updated_at
        `;

        const values = [name, email, id];
        const result = await pool.query(query, values);

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return new User({
            id: row.id,
            name: row.name,
            email: row.email,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        });
    }

    async delete(id) {
        const query = 'DELETE FROM users WHERE id = $1 RETURNING id';
        const result = await pool.query(query, [id]);
        return result.rows.length > 0;
    }
}

module.exports = UserRepository;
