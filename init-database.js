const { pool, db } = require('./database');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('Created uploads directory');
}

// Create tables
const createTables = async () => {
    try {
        // Admin users table
        await pool.query(`CREATE TABLE IF NOT EXISTS admin_users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);
        console.log('Admin users table created');

        // Blogs table
        await pool.query(`CREATE TABLE IF NOT EXISTS blogs (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            content TEXT,
            image TEXT,
            status VARCHAR(50) DEFAULT 'draft',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);
        console.log('Blogs table created');

        // Projects table
        await pool.query(`CREATE TABLE IF NOT EXISTS projects (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            category VARCHAR(100) DEFAULT 'general',
            image TEXT,
            status VARCHAR(50) DEFAULT 'draft',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);
        console.log('Projects table created');

        // Research table
        await pool.query(`CREATE TABLE IF NOT EXISTS research (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            description TEXT,
            content TEXT,
            image TEXT,
            tags TEXT,
            status VARCHAR(50) DEFAULT 'draft',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);
        console.log('Research table created');

        // Profile table
        await pool.query(`CREATE TABLE IF NOT EXISTS profile (
            id INTEGER PRIMARY KEY,
            name VARCHAR(255),
            title VARCHAR(255),
            email VARCHAR(255),
            phone VARCHAR(100),
            location VARCHAR(255),
            bio TEXT,
            long_about_me TEXT,
            working_hours TEXT,
            cv_file TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);
        console.log('Profile table created');

    } catch (error) {
        console.error('Error creating tables:', error.message);
        throw error;
    }
};

// Insert initial data
const insertInitialData = async () => {
    try {
        // Create admin user
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        const adminResult = await pool.query(
            `INSERT INTO admin_users (username, password) VALUES ($1, $2) ON CONFLICT (username) DO NOTHING RETURNING id`,
            ['admin', hashedPassword]
        );
        
        if (adminResult.rows.length > 0) {
            console.log('Admin user created (username: admin, password: admin123)');
        } else {
            console.log('Admin user already exists');
        }

        // Insert sample blogs
        const sampleBlogs = [
            {
                title: "Seismic Safety in RCC Buildings",
                description: "Practical detailing tips for ductility and performance in seismic regions.",
                content: "This blog post discusses the importance of seismic safety in reinforced concrete buildings...",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=Seismic+Safety",
                status: "published"
            },
            {
                title: "Sustainable Road Materials",
                description: "Evaluating stabilizers and locally available aggregates for low‑volume roads.",
                content: "Exploring sustainable materials for road construction in Nepal...",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=Road+Materials",
                status: "published"
            },
            {
                title: "Teaching Civil Engineering",
                description: "Bridging theory and site practice for junior engineers.",
                content: "My experience teaching structural engineering and connecting theory with real-world applications...",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=Teaching+CE",
                status: "published"
            }
        ];

        for (const blog of sampleBlogs) {
            await pool.query(
                `INSERT INTO blogs (title, description, content, image, status) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING`,
                [blog.title, blog.description, blog.content, blog.image, blog.status]
            );
        }

        // Insert sample projects
        const sampleProjects = [
            {
                title: "Municipal Office Complex",
                description: "G+4 RCC building including structural design, tender documents, and site supervision.",
                category: "buildings",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=Office+Complex",
                status: "published"
            },
            {
                title: "Rural Road Rehabilitation",
                description: "Upgrading 18 km of gravel road with slope stabilization, culverts, and surface improvements.",
                category: "roads",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=Road+Rehab",
                status: "published"
            },
            {
                title: "Structural Design Studio (Lecturer)",
                description: "Course coordination and mentoring for steel and RCC design projects.",
                category: "academic",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=Teaching",
                status: "published"
            }
        ];

        for (const project of sampleProjects) {
            await pool.query(
                `INSERT INTO projects (title, description, category, image, status) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING`,
                [project.title, project.description, project.category, project.image, project.status]
            );
        }

        // Insert sample research
        const sampleResearch = [
            {
                title: "Seismic‑Resilient Building Design",
                description: "Analytical study of RC frame performance and detailing for seismic zones in Nepal.",
                content: "This research focuses on developing seismic-resistant building designs specifically for Nepal's high-risk zones...",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=Seismic+Design",
                tags: "Structures,Seismic",
                status: "published"
            },
            {
                title: "Sustainable Urban Drainage Systems (SuDS)",
                description: "Assessment of stormwater management strategies for dense urban catchments.",
                content: "Research on implementing sustainable drainage solutions for urban areas in Nepal...",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=SuDS",
                tags: "Hydrology,Urban",
                status: "published"
            },
            {
                title: "Pavement Design and Maintenance",
                description: "Optimizing flexible pavement layers and low‑volume road maintenance planning.",
                content: "Study on cost-effective pavement solutions for Nepal's road infrastructure...",
                image: "https://placehold.co/400x300/2563eb/ffffff?text=Pavement",
                tags: "Transportation,Pavement",
                status: "published"
            }
        ];

        for (const research of sampleResearch) {
            await pool.query(
                `INSERT INTO research (title, description, content, image, tags, status) VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT DO NOTHING`,
                [research.title, research.description, research.content, research.image, research.tags, research.status]
            );
        }

        // Insert profile data
        const profileResult = await pool.query(
            `INSERT INTO profile (id, name, title, email, phone, location, bio, long_about_me, working_hours) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT (id) DO NOTHING RETURNING id`,
            [1, "SasiShekhar Thapa", "Civil Engineer", "sashekhar@example.com", "+977 9841000000", "Kathmandu, Nepal", "Civil engineer specializing in buildings and roads across Nepal. I plan, design, and deliver safe, sustainable infrastructure and teach structural engineering as a lecturer.", "Hello! I'm SasiShekhar Thapa — a passionate civil engineer with over 8 years of experience delivering reliable buildings and roads across Nepal. My journey in civil engineering began with a deep fascination for how structures stand tall against nature's forces and how roads connect communities.\n\nMy work spans the entire project lifecycle: from initial structural design and analysis to site supervision and contract administration. I specialize in reinforced concrete structures, seismic-resistant design, and sustainable infrastructure solutions. Having worked in Nepal's challenging terrain and seismic zones, I've developed expertise in creating structures that are not just safe, but also resilient to local conditions.\n\nBeyond construction, I'm passionate about education. As a lecturer in civil engineering, I mentor future professionals, bridging the gap between theoretical knowledge and practical application. I believe that the best engineers are those who understand both the science and the art of building.\n\nMy projects range from municipal office complexes and residential buildings to rural road rehabilitation and urban infrastructure development. Each project teaches me something new about engineering, community needs, and sustainable development.\n\nI'm committed to advancing civil engineering practices in Nepal, focusing on seismic safety, sustainable materials, and cost-effective solutions that serve our communities for generations to come.", "9:00 AM - 5:00 PM"]
        );
        
        if (profileResult.rows.length > 0) {
            console.log('Profile data inserted');
        } else {
            console.log('Profile data already exists');
        }

    } catch (error) {
        console.error('Error inserting initial data:', error.message);
        throw error;
    }
};

// Main initialization function
const initializeDatabase = async () => {
    try {
        console.log('Starting database initialization...');
        
        await createTables();
        await insertInitialData();
        
        console.log('\n✅ Database initialization completed successfully!');
        console.log('\n📋 Database contains:');
        console.log('   - Admin user (username: admin, password: admin123)');
        console.log('   - Sample blog posts');
        console.log('   - Sample projects');
        console.log('   - Sample research works');
        console.log('   - Profile information');
        console.log('\n🚀 You can now start the server with: npm start');
        console.log('   Or run in development mode: npm run dev');
        
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        process.exit(1);
    } finally {
        await pool.end();
        console.log('\nDatabase connection closed.');
    }
};

// Run initialization
initializeDatabase();
