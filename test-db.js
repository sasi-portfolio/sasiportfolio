const { db } = require('./database');

async function testDatabase() {
    try {
        console.log('🧪 Testing PostgreSQL Database Connection...');
        
        // Test a simple query
        const result = await db.get("SELECT 1 as test");
        console.log('✅ Database connection successful!');
        console.log('Test query result:', result);
        
        // Test if tables exist
        const tables = await db.all(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        
        console.log('\n📋 Available tables:');
        tables.forEach(table => {
            console.log(`   - ${table.table_name}`);
        });
        
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.error('Make sure your .env file has the correct database credentials:');
        console.error('DB_HOST=db.xxxxxxxxxxxxx.supabase.co');
        console.error('DB_NAME=postgres');
        console.error('DB_USER=postgres');
        console.error('DB_PASSWORD=your-database-password');
        console.error('DB_PORT=5432');
    } finally {
        await db.close();
        console.log('\nDatabase connection closed.');
    }
}

testDatabase();
