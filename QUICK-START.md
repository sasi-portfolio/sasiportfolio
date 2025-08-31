# 🚀 Quick Start: Deploy Your Portfolio to GitHub & Hosting

## ⚡ Super Quick Setup (5 minutes)

### 1. Run the Setup Script
```bash
# On Windows:
deploy-quick.bat

# On Mac/Linux:
chmod +x deploy-quick.sh
./deploy-quick.sh
```

### 2. Create GitHub Repository
- Go to [github.com/new](https://github.com/new)
- Name: `sasiportfolio`
- Make it public
- **Don't** initialize with README

### 3. Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/sasiportfolio.git
git branch -M main
git push -u origin main
```

### 4. Deploy to Hosting (Choose One)

#### 🌟 **Render (FREE - Recommended)**
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click "New Web Service"
4. Select your repository
5. Set environment variables:
   - `NODE_ENV`: `production`
   - `PORT`: `10000`
   - `MAIL_USER`: Your Gmail
   - `MAIL_APP_PASSWORD`: Gmail app password
   - `JWT_SECRET`: Random string
6. Deploy!

#### 🚂 Railway
1. Go to [railway.app](https://railway.app)
2. Connect GitHub
3. Deploy automatically
4. Set same environment variables

#### 🦸 Heroku
1. Go to [heroku.com](https://heroku.com)
2. Install CLI: `npm install -g heroku`
3. `heroku create your-app-name`
4. Set variables and deploy

## 🔧 Environment Setup

Create a `.env` file:
```env
PORT=3001
MAIL_USER=your-email@gmail.com
MAIL_APP_PASSWORD=your-gmail-app-password
JWT_SECRET=your-secret-key
```

## 📧 Gmail Setup (for Contact Form)

1. Enable 2-Factor Authentication
2. Generate App Password:
   - Google Account → Security → 2-Step Verification → App passwords
   - Use this password in `MAIL_APP_PASSWORD`

## 🌐 Your Website URLs

- **Main Site**: `https://your-app-name.onrender.com`
- **Admin Panel**: `https://your-app-name.onrender.com/admin`

## 🆘 Need Help?

- 📖 **Full Guide**: See `deploy.md`
- 🐛 **Issues**: Check platform-specific docs
- 📧 **Support**: sasishekharthapa@gmail.com

## 💰 Costs

- **Render**: FREE tier available
- **Railway**: Pay-per-use (~$5-20/month)
- **Heroku**: $7/month minimum

## ⚠️ Important Notes

- SQLite database resets on free tiers
- Environment variables are required
- Admin panel: `/admin` route
- Default admin: `admin` / `admin123`

---

**🎯 Goal**: Get your portfolio online in under 10 minutes!

**Next**: Customize content, add projects, and share your portfolio!
