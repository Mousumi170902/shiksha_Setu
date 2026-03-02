# CI/CD Pipeline Setup Guide

## Overview
This guide helps you set up continuous integration and deployment for Shiksha Setu using GitHub Actions.

## Prerequisites
- GitHub repository with the code pushed
- Vercel account (for frontend deployment)
- Railway account (for backend deployment)
- Slack workspace (optional, for notifications)

## Step 1: Frontend Deployment on Vercel

### Create Vercel Project
1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Click "Add New..." → "Project"
4. Import your repository
5. Set Root Directory to `shiksha-setu-frontend`

### Configure Environment Variables in Vercel
1. Go to Project Settings → Environment Variables
2. Add:
   - `VITE_API_URL`: Your backend API URL (e.g., `https://your-backend.com`)

### Get Vercel Tokens
1. Go to [vercel.com/account/tokens](https://vercel.com/account/tokens)
2. Create a new token
3. Copy the token

### Add GitHub Secrets
1. Go to your GitHub repository settings
2. Click "Secrets and variables" → "Actions"
3. Add these secrets:
   - `VERCEL_TOKEN`: Your Vercel token
   - `VERCEL_ORG_ID`: Found in Vercel account settings
   - `VERCEL_PROJECT_ID`: Found in project settings
   - `PROD_API_URL`: Your production API URL

## Step 2: Backend Deployment on Railway

### Create Railway Project
1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub Repo"
3. Select your repository
4. Choose Java/Maven as the build service

### Configure Railway
1. Go to Project Settings
2. Set Start Command: `java -jar target/lms-backend-*.jar`
3. Set Port: `8080`
4. Add Environment Variables:
   - Database credentials
   - JWT secret
   - Mail configuration

### Get Railway Token
1. Go to Account Settings → API Tokens
2. Create a new token
3. Copy the token

### Add to GitHub Secrets
- `RAILWAY_TOKEN`: Your Railway API token

## Step 3: Optional - Slack Notifications

### Create Slack Webhook
1. Go to [api.slack.com/apps](https://api.slack.com/apps)
2. Create a new app
3. Enable Incoming Webhooks
4. Create a new webhook
5. Copy the webhook URL

### Add to GitHub Secrets
- `SLACK_WEBHOOK`: Your Slack webhook URL

## Step 4: Verify CI/CD Pipeline

### Run Deployment
1. Push code to `main` branch:
   ```bash
   git add .
   git commit -m "Setup CI/CD pipeline"
   git push origin main
   ```

2. Go to GitHub → Actions tab
3. Watch the workflow execute

### Expected Steps
- ✅ Checkout code
- ✅ Setup Node.js
- ✅ Install dependencies
- ✅ Run ESLint
- ✅ Build frontend
- ✅ Deploy to Vercel
- ✅ Build backend
- ✅ Deploy to Railway
- ✅ Send Slack notification

## Monitoring Deployments

### GitHub Actions
- View logs: Repository → Actions → Select workflow
- Check status: Real-time in Actions tab

### Vercel
- View deployments: Project → Deployments
- Check logs: Click on deployment → Logs

### Railway
- View deployments: Project → Deployments
- Check logs: Click on deployment → Logs

## Troubleshooting

### Build Fails
1. Check GitHub Actions logs
2. Verify environment variables
3. Test build locally: `npm run build` / `mvn clean package`

### Deployment Fails
1. Check platform-specific logs (Vercel/Railway)
2. Verify API connectivity
3. Check database credentials

### Environment Variables Not Working
1. Ensure secrets are added correctly
2. Verify secret names match workflow file
3. Check environment variable access in code

## Manual Deployment

### Deploy Frontend Manually to Vercel
```bash
npm install -g vercel
cd shiksha-setu-frontend
vercel --prod
```

### Deploy Backend Manually to Railway
```bash
npm install -g @railway/cli
railway login
cd shiksha-setu-backend
railway deploy
```

## Best Practices

1. **Always Test Locally First**
   - Run `npm run build` before pushing
   - Run `mvn clean package` before pushing

2. **Use Meaningful Commit Messages**
   ```
   git commit -m "feat: Add payment integration"
   git commit -m "fix: Resolve dashboard loading issue"
   ```

3. **Create Feature Branches**
   ```bash
   git checkout -b feature/payment-integration
   # Make changes
   git push origin feature/payment-integration
   # Create Pull Request
   ```

4. **Monitor Deployments**
   - Check GitHub Actions after each push
   - Monitor logs in Vercel and Railway
   - Test deployed app in production

5. **Keep Secrets Secure**
   - Never commit `.env` files
   - Use environment variables for secrets
   - Rotate tokens regularly

## Next Steps

1. Test the pipeline with a test deployment
2. Configure monitoring and alerts
3. Set up automated testing
4. Create staging environment
5. Document any custom configurations

For questions or issues, refer to the main README.md or contact the development team.
