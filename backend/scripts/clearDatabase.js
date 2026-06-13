require('dotenv').config();
const pool = require('../src/config/database');

const clearDatabase = async () => {
    try {
        console.log('🧹 Clearing database...');

        // TRUNCATE removes all data from tables efficiently
        // CASCADE handles foreign key constraints
        await pool.query(`
            TRUNCATE TABLE
                applications,
                favorites,
                jobs,
                users
            RESTART IDENTITY CASCADE;
        `);

        console.log('✅ Database cleared successfully!');
        console.log('📝 All data removed from:');
        console.log('   - applications');
        console.log('   - favorites');
        console.log('   - jobs');
        console.log('   - users');
        console.log('🔄 Auto-increment IDs have been reset to 1');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error clearing database:', error.message);
        process.exit(1);
    }
};

clearDatabase();
