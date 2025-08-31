# Deployment Guide

This guide will help you deploy your portfolio website to various hosting platforms.

## Prerequisites

1. **GitHub Account**: Make sure you have a GitHub account
2. **Node.js Knowledge**: Basic understanding of Node.js deployment
3. **Environment Variables**: Prepare your email and JWT credentials

## Step 1: Push to GitHub

### 1.1 Initialize Git Repository
```bash
git init
git add .
git commit -m "Initial commit: Portfolio website"
```

### 1.2 Create GitHub Repository
1. Go to [github.com](https://github.com)
2. Click "New repository"
3. Name it `sasiportfolio` (or your preferred name)
4. Make it public or private
5. Don't initialize with README (we already have one)

### 1.3 Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/sasiportfolio.git
git branch -M main
git push -u origin main
```

## Step 2: Choose Hosting Platform

### Option A: Render (Recommended - Free)

1. **Sign Up**: Go to [render.com](https://render.com) and create an account
2. **Connect GitHub**: Connect your GitHub account
3. **New Web Service**: Click "New" → "Web Service"
4. **Select Repository**: Choose your `sasiportfolio` repository
5. **Configure**:
   - **Name**: `sasi-portfolio`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

6. **Environment Variables**:
   - `NODE_ENV`: `production`
   - `PORT`: `10000`
   - `MAIL_USER`: Your Gmail address
   - `MAIL_APP_PASSWORD`: Your Gmail app password
   - `JWT_SECRET`: A strong random string

7. **Deploy**: Click "Create Web Service"

### Option B: Railway

1. **Sign Up**: Go to [railway.app](https://railway.app)
2. **Connect GitHub**: Connect your repository
3. **Deploy**: Railway will automatically detect Node.js and deploy
4. **Environment Variables**: Set the same variables as above

### Option C: Heroku

1. **Sign Up**: Go to [heroku.com](https://heroku.com)
2. **Install Heroku CLI**: Follow their installation guide
3. **Login**: `heroku login`
4. **Create App**: `heroku create your-app-name`
5. **Set Variables**:
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set MAIL_USER=your-email@gmail.com
   heroku config:set MAIL_APP_PASSWORD=your-app-password
   heroku config:set JWT_SECRET=your-secret-key
   ```
6. **Deploy**: `git push heroku main`

## Step 3: Configure Email (Gmail)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
3. **Use this password** in your `MAIL_APP_PASSWORD` environment variable

## Step 4: Test Your Deployment

1. **Visit your website**: Check if it loads correctly
2. **Test contact form**: Send a test message
3. **Test admin panel**: Try logging in at `/admin`
4. **Check logs**: Monitor for any errors

## Step 5: Custom Domain (Optional)

### Render
1. Go to your service settings
2. Click "Custom Domains"
3. Add your domain and configure DNS

### Railway
1. Go to your project settings
2. Add custom domain
3. Configure DNS records

### Heroku
1. Install Heroku CLI addon: `heroku addons:create custom-domains:basic`
2. Add domain: `heroku domains:add www.yourdomain.com`
3. Configure DNS

## Troubleshooting

### Common Issues

1. **Build Fails**:
   - Check if all dependencies are in `package.json`
   - Ensure Node.js version compatibility

2. **Environment Variables**:
   - Verify all required variables are set
   - Check for typos in variable names

3. **Database Issues**:
   - SQLite files are not persistent on free tiers
   - Consider using PostgreSQL for production

4. **Port Issues**:
   - Most platforms use `process.env.PORT`
   - Your app should listen on the provided port

### Getting Help

- Check platform-specific documentation
- Review application logs
- Test locally with the same environment variables
- Check GitHub issues for similar problems

## Maintenance

1. **Regular Updates**: Keep dependencies updated
2. **Monitor Logs**: Check for errors regularly
3. **Backup Data**: Export important content
4. **Security**: Regularly rotate JWT secrets

## Cost Considerations

- **Render**: Free tier available, $7/month for paid
- **Railway**: Pay-per-use, typically $5-20/month
- **Heroku**: Free tier discontinued, $7/month minimum

Choose based on your budget and requirements!
