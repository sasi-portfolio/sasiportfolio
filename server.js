require('dotenv').config();
const express = require('express');
const { db } = require('./database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Basic middleware
app.use(cors({
    origin: true,
    methods: ['GET','POST','PUT','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type','Authorization'],
    credentials: false
}));

// Add Content Security Policy headers
app.use((req, res, next) => {
    res.setHeader(
        'Content-Security-Policy',
        "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; img-src 'self' data: https:; font-src 'self' https://cdnjs.cloudflare.com; connect-src 'self' http: https:;"
    );
    next();
});

app.use(express.json());
app.use(express.static('public'));
app.use(express.static('.')); // Serve files from root directory

// Ensure uploads directory exists (helps on fresh machines)
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('Created uploads directory at', uploadsDir);
}

// Database setup - PostgreSQL connection is handled in database.js
console.log('Connected to PostgreSQL database');

// JWT Secret (in production, use environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Unauthorized: missing token' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Forbidden: invalid or expired token' });
        }
        req.user = user;
        next();
    });
};

// File upload configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/')
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit for CV files
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only image and PDF files are allowed!'), false);
        }
    }
});

// Routes
// Contact form - send email
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER || 'sasishekharthapa@gmail.com',
        pass: process.env.MAIL_APP_PASSWORD || process.env.MAIL_PASS
    }
});

app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Name, email and message are required.' });
        }

        const mailOptions = {
            from: `Portfolio Contact <${process.env.MAIL_USER || 'sasishekharthapa@gmail.com'}>`,
            to: 'sasishekharthapa@gmail.com',
            replyTo: email,
            subject: `[Portfolio] ${subject || 'New message from contact form'}`,
            text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || '-'}\n\n${message}`
        };

        await transporter.sendMail(mailOptions);
        res.json({ success: true });
    } catch (err) {
        console.error('Email send failed:', err.message);
        res.status(500).json({ error: 'Failed to send message. Please try again later.' });
    }
});

// Admin Authentication
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        const user = await db.get("SELECT * FROM admin_users WHERE username = $1", [username]);
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, user: { id: user.id, username: user.username } });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Change admin password
app.post('/api/admin/password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current and new passwords are required' });
        }

        const user = await db.get("SELECT * FROM admin_users WHERE id = $1", [req.user.id]);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const valid = await bcrypt.compare(currentPassword, user.password);
        if (!valid) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }

        const hashed = await bcrypt.hash(newPassword, 10);
        await db.run("UPDATE admin_users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2", [hashed, user.id]);
        res.json({ success: true });
    } catch (error) {
        console.error('Password change error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// Blog Posts API
app.get('/api/blogs', async (req, res) => {
    try {
        const status = req.query.status || 'published';
        const query = status === 'all' ? "SELECT * FROM blogs ORDER BY created_at DESC" : "SELECT * FROM blogs WHERE status = $1 ORDER BY created_at DESC";
        const params = status === 'all' ? [] : [status];
        
        const rows = await db.all(query, params);
        res.json(rows);
    } catch (error) {
        console.error('Blogs fetch error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.post('/api/blogs', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { title, description, content, status } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : req.body.image || '';
        
        const query = "INSERT INTO blogs (title, description, content, image, status, created_at) VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP) RETURNING *";
        
        const result = await db.run(query, [title, description, content, image, status]);
        const blog = await db.get("SELECT * FROM blogs WHERE id = $1", [result.lastID]);
        res.status(201).json(blog);
    } catch (error) {
        console.error('Blog creation error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.put('/api/blogs/:id', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, content, status } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;
        
        const query = "UPDATE blogs SET title = $1, description = $2, content = $3, image = $4, status = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6";
        
        const result = await db.run(query, [title, description, content, image, status, id]);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Blog not found' });
        }
        
        const blog = await db.get("SELECT * FROM blogs WHERE id = $1", [id]);
        res.json(blog);
    } catch (error) {
        console.error('Blog update error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.delete('/api/blogs/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await db.run("DELETE FROM blogs WHERE id = $1", [id]);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Blog not found' });
        }
        
        res.json({ message: 'Blog deleted successfully' });
    } catch (error) {
        console.error('Blog deletion error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Get individual blog by ID
app.get('/api/blogs/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const blog = await db.get("SELECT * FROM blogs WHERE id = $1", [id]);
        
        if (!blog) {
            return res.status(404).json({ error: 'Blog not found' });
        }
        
        res.json(blog);
    } catch (error) {
        console.error('Blog fetch error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Projects API
app.get('/api/projects', async (req, res) => {
    try {
        const status = req.query.status || 'published';
        const query = status === 'all' ? "SELECT * FROM projects ORDER BY created_at DESC" : "SELECT * FROM projects WHERE status = $1 ORDER BY created_at DESC";
        const params = status === 'all' ? [] : [status];
        
        const rows = await db.all(query, params);
        res.json(rows);
    } catch (error) {
        console.error('Projects fetch error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.post('/api/projects', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { title, description, category, status } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : req.body.image || '';
        
        const query = "INSERT INTO projects (title, description, category, image, status, created_at) VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP) RETURNING *";
        
        const result = await db.run(query, [title, description, category, image, status]);
        const project = await db.get("SELECT * FROM projects WHERE id = $1", [result.lastID]);
        res.status(201).json(project);
    } catch (error) {
        console.error('Project creation error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.put('/api/projects/:id', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, category, status } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;
        
        const query = "UPDATE projects SET title = $1, description = $2, category = $3, image = $4, status = $5, updated_at = CURRENT_TIMESTAMP WHERE id = $6";
        
        const result = await db.run(query, [title, description, category, image, status, id]);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        const project = await db.get("SELECT * FROM projects WHERE id = $1", [id]);
        res.json(project);
    } catch (error) {
        console.error('Project update error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.delete('/api/projects/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await db.run("DELETE FROM projects WHERE id = $1", [id]);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error('Project deletion error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Get individual project by ID
app.get('/api/projects/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const project = await db.get("SELECT * FROM projects WHERE id = $1", [id]);
        
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        res.json(project);
    } catch (error) {
        console.error('Project fetch error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Research API
app.get('/api/research', async (req, res) => {
    try {
        const status = req.query.status || 'published';
        const query = status === 'all' ? "SELECT * FROM research ORDER BY created_at DESC" : "SELECT * FROM research WHERE status = $1 ORDER BY created_at DESC";
        const params = status === 'all' ? [] : [status];
        
        const rows = await db.all(query, params);
        res.json(rows);
    } catch (error) {
        console.error('Research fetch error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.post('/api/research', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { title, description, content, tags, status } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : req.body.image || '';
        
        const query = "INSERT INTO research (title, description, content, image, tags, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP) RETURNING *";
        
        const result = await db.run(query, [title, description, content, image, tags, status]);
        const research = await db.get("SELECT * FROM research WHERE id = $1", [result.lastID]);
        res.status(201).json(research);
    } catch (error) {
        console.error('Research creation error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.put('/api/research/:id', authenticateToken, upload.single('image'), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, content, tags, status } = req.body;
        const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;
        
        const query = "UPDATE research SET title = $1, description = $2, content = $3, image = $4, tags = $5, status = $6, updated_at = CURRENT_TIMESTAMP WHERE id = $7";
        
        const result = await db.run(query, [title, description, content, image, tags, status, id]);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Research not found' });
        }
        
        const research = await db.get("SELECT * FROM research WHERE id = $1", [id]);
        res.json(research);
    } catch (error) {
        console.error('Research update error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.delete('/api/research/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await db.run("DELETE FROM research WHERE id = $1", [id]);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Research not found' });
        }
        
        res.json({ message: 'Research deleted successfully' });
    } catch (error) {
        console.error('Research deletion error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Get individual research by ID
app.get('/api/research/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const research = await db.get("SELECT * FROM research WHERE id = $1", [id]);
        
        if (!research) {
            return res.status(404).json({ error: 'Research not found' });
        }
        
        res.json(research);
    } catch (error) {
        console.error('Research fetch error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Profile API
app.get('/api/profile', async (req, res) => {
    try {
        const profile = await db.get("SELECT * FROM profile WHERE id = 1");
        res.json(profile || {});
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
    try {
        const { name, title, email, phone, location, bio, long_about_me, working_hours } = req.body;
        
        await db.run("INSERT INTO profile (id, name, title, email, phone, location, bio, long_about_me, working_hours, updated_at) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP) ON CONFLICT (id) DO UPDATE SET name = $1, title = $2, email = $3, phone = $4, location = $5, bio = $6, long_about_me = $7, working_hours = $8, updated_at = CURRENT_TIMESTAMP", 
            [name, title, email, phone, location, bio, long_about_me, working_hours]);
        
        const profile = await db.get("SELECT * FROM profile WHERE id = 1");
        res.json(profile);
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// CV Upload API
app.post('/api/profile/cv', authenticateToken, upload.single('cv'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No CV file uploaded' });
        }
        
        const cvPath = `/uploads/${req.file.filename}`;
        
        await db.run("UPDATE profile SET cv_file = $1, updated_at = CURRENT_TIMESTAMP WHERE id = 1", [cvPath]);
        
        res.json({ 
            message: 'CV uploaded successfully',
            cv_file: cvPath
        });
    } catch (error) {
        console.error('CV upload error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Dashboard Stats
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
    try {
        const blogCount = await db.get("SELECT COUNT(*) as total FROM blogs");
        const projectCount = await db.get("SELECT COUNT(*) as total FROM projects");
        const researchCount = await db.get("SELECT COUNT(*) as total FROM research");
        const publishedBlogs = await db.get("SELECT COUNT(*) as total FROM blogs WHERE status = 'published'");
        const publishedProjects = await db.get("SELECT COUNT(*) as total FROM projects WHERE status = 'published'");
        const publishedResearch = await db.get("SELECT COUNT(*) as total FROM research WHERE status = 'published'");
        
        res.json({
            totalBlogs: blogCount.total,
            totalProjects: projectCount.total,
            totalResearch: researchCount.total,
            publishedContent: publishedBlogs.total + publishedProjects.total + publishedResearch.total,
            draftContent: (blogCount.total + projectCount.total + researchCount.total) - (publishedBlogs.total + publishedProjects.total + publishedResearch.total)
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ error: 'Database error' });
    }
});

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Serve the main portfolio page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'sasi.html'));
});

// Serve admin pages
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-login.html'));
});

app.get('/admin/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin-dashboard.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!', details: err && err.message ? err.message : undefined });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Portfolio website: http://localhost:${PORT}`);
    console.log(`Admin panel: http://localhost:${PORT}/admin`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
    try {
        await db.close();
        console.log('Database connection closed.');
    } catch (err) {
        console.error('Error closing database:', err.message);
    }
    process.exit(0);
});
