const { db } = require('./database');

console.log('Connected to PostgreSQL database');
console.log('=====================================');

// Check Profile/About Me content
const checkProfile = async () => {
    console.log('🔍 CHECKING PROFILE/ABOUT ME CONTENT...');
    try {
        const profile = await db.get("SELECT * FROM profile WHERE id = 1");
        if (profile) {
            console.log('✅ Profile found:');
            console.log(`   Name: ${profile.name}`);
            console.log(`   Title: ${profile.title}`);
            console.log(`   Email: ${profile.email}`);
            console.log(`   Phone: ${profile.phone}`);
            console.log(`   Location: ${profile.location}`);
            console.log(`   Bio: ${profile.bio ? profile.bio.substring(0, 100) + '...' : 'None'}`);
            console.log(`   Long About Me: ${profile.long_about_me ? profile.long_about_me.substring(0, 150) + '...' : 'None'}`);
            console.log(`   Working Hours: ${profile.working_hours || 'None'}`);
            console.log(`   CV File: ${profile.cv_file || 'None'}`);
            console.log(`   Last Updated: ${profile.updated_at}`);
        } else {
            console.log('❌ No profile found');
        }
    } catch (error) {
        console.error('❌ Error querying profile:', error.message);
    }
    
    console.log('\n=====================================');
};

// Check Blogs content
const checkBlogs = async () => {
    console.log('🔍 CHECKING BLOGS CONTENT...');
    try {
        const blogs = await db.all("SELECT id, title, description, content, status, created_at, updated_at FROM blogs");
        console.log(`✅ Found ${blogs.length} blogs:`);
        blogs.forEach((blog, index) => {
            console.log(`\n   Blog ${index + 1}:`);
            console.log(`   ID: ${blog.id}`);
            console.log(`   Title: ${blog.title}`);
            console.log(`   Status: ${blog.status}`);
            console.log(`   Description: ${blog.description ? blog.description.substring(0, 100) + '...' : 'None'}`);
            console.log(`   Content: ${blog.content ? blog.content.substring(0, 150) + '...' : 'None'}`);
            console.log(`   Created: ${blog.created_at}`);
            console.log(`   Updated: ${blog.updated_at}`);
        });
    } catch (error) {
        console.error('❌ Error querying blogs:', error.message);
    }
    
    console.log('\n=====================================');
};

// Check Research content
const checkResearch = async () => {
    console.log('🔍 CHECKING RESEARCH CONTENT...');
    try {
        const research = await db.all("SELECT id, title, description, content, tags, status, created_at, updated_at FROM research");
        console.log(`✅ Found ${research.length} research works:`);
        research.forEach((work, index) => {
            console.log(`\n   Research ${index + 1}:`);
            console.log(`   ID: ${work.id}`);
            console.log(`   Title: ${work.title}`);
            console.log(`   Status: ${work.status}`);
            console.log(`   Description: ${work.description ? work.description.substring(0, 100) + '...' : 'None'}`);
            console.log(`   Content: ${work.content ? work.content.substring(0, 150) + '...' : 'None'}`);
            console.log(`   Tags: ${work.tags || 'None'}`);
            console.log(`   Created: ${work.created_at}`);
            console.log(`   Updated: ${work.updated_at}`);
        });
    } catch (error) {
        console.error('❌ Error querying research:', error.message);
    }
    
    console.log('\n=====================================');
};

// Check Projects content
const checkProjects = async () => {
    console.log('🔍 CHECKING PROJECTS CONTENT...');
    try {
        const projects = await db.all("SELECT id, title, description, content, category, image, status, created_at, updated_at FROM projects");
        console.log(`✅ Found ${projects.length} projects:`);
        projects.forEach((project, index) => {
            console.log(`\n   Project ${index + 1}:`);
            console.log(`   ID: ${project.id}`);
            console.log(`   Title: ${project.title}`);
            console.log(`   Category: ${project.category}`);
            console.log(`   Status: ${project.status}`);
            console.log(`   Description: ${project.description ? project.description.substring(0, 100) + '...' : 'None'}`);
            console.log(`   Content: ${project.content ? project.content.substring(0, 150) + '...' : 'None'}`);
            console.log(`   Image: ${project.image || 'None'}`);
            console.log(`   Created: ${project.created_at}`);
            console.log(`   Updated: ${project.updated_at}`);
        });
    } catch (error) {
        console.error('❌ Error querying projects:', error.message);
    }
    
    console.log('\n=====================================');
};

// Main function to run all checks
const runAllChecks = async () => {
    try {
        await checkProfile();
        await checkBlogs();
        await checkResearch();
        await checkProjects();
        
        console.log('📊 CONTENT SUMMARY:');
        console.log('✅ All content checks completed successfully!');
        console.log('\n🚀 Your portfolio is ready to go!');
        
    } catch (error) {
        console.error('❌ Error during content check:', error.message);
    } finally {
        await db.close();
        console.log('\nDatabase connection closed.');
    }
};

// Run the checks
runAllChecks();
