require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../src/config/database');

const setupDatabase = async () => {
    try {
        console.log('🔧 Setting up database...');

        // Read schema file
        const schemaPath = path.join(__dirname, '../src/infrastructure/database/schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        // Execute schema
        await pool.query(schema);

        console.log('✅ Database schema created successfully!');
        console.log('📝 Tables created:');
        console.log('   - users');
        console.log('   - jobs');
        console.log('   - favorites');
        console.log('   - applications');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error setting up database:', error.message);
        process.exit(1);
    }
};

setupDatabase();
