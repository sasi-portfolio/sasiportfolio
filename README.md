# Sasi Portfolio Website

A full-stack portfolio website built with Node.js, Express, and SQLite, featuring an admin panel for content management.

## Features

- **Portfolio Display**: Showcase your projects, research, and blog posts
- **Admin Panel**: Manage content through a secure admin interface
- **Blog System**: Create and manage blog posts
- **Project Management**: Organize and display your projects by category
- **Research Publications**: Highlight your research work
- **Contact Form**: Allow visitors to reach out to you
- **Responsive Design**: Mobile-friendly interface
- **File Uploads**: Support for images and CV uploads

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Authentication**: JWT, bcryptjs
- **File Handling**: Multer
- **Email**: Nodemailer
- **Frontend**: HTML, CSS, JavaScript

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Git

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/sasiportfolio.git
cd sasiportfolio
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
PORT=3001
MAIL_USER=your-email@gmail.com
MAIL_APP_PASSWORD=your-app-password
JWT_SECRET=your-secret-key
```

4. Initialize the database:
```bash
npm run init-db
```

5. Start the development server:
```bash
npm run dev
```

The website will be available at `http://localhost:3001`

## Environment Variables

- `PORT`: Server port (default: 3001)
- `MAIL_USER`: Gmail address for contact form
- `MAIL_APP_PASSWORD`: Gmail app password
- `JWT_SECRET`: Secret key for JWT tokens

## Usage

### Admin Access
- Navigate to `/admin` to access the admin login
- Default credentials are set during database initialization
- Change password after first login

### Content Management
- **Blogs**: Create, edit, and manage blog posts
- **Projects**: Organize projects by category
- **Research**: Manage research publications
- **Profile**: Update personal information and upload CV

## Deployment

### Option 1: Render (Recommended for Free Hosting)
1. Push your code to GitHub
2. Sign up at [render.com](https://render.com)
3. Connect your GitHub repository
4. Deploy as a Web Service
5. Set environment variables in Render dashboard

### Option 2: Railway
1. Push your code to GitHub
2. Sign up at [railway.app](https://railway.app)
3. Connect your GitHub repository
4. Deploy and set environment variables

### Option 3: Heroku
1. Push your code to GitHub
2. Sign up at [heroku.com](https://heroku.com)
3. Create a new app and connect your repository
4. Set environment variables in Heroku dashboard

## Database Schema

The application uses SQLite with the following main tables:
- `admin_users`: Admin authentication
- `blogs`: Blog posts
- `projects`: Project portfolio
- `research`: Research publications
- `profile`: Personal information

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support, email sasishekharthapa@gmail.com or create an issue in the GitHub repository.
