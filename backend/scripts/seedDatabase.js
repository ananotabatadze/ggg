require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../src/config/database');

const seedDatabase = async () => {
    try {
        console.log('🌱 Seeding database...');

        // Read seed file
        const seedPath = path.join(__dirname, '../src/infrastructure/database/seed.sql');
        const seed = fs.readFileSync(seedPath, 'utf8');

        // Execute seed
        await pool.query(seed);

        console.log('✅ Database seeded successfully!');
        console.log('📝 Sample data inserted:');
        console.log('   - 10 job listings');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error.message);
        process.exit(1);
    }
};

seedDatabase();
