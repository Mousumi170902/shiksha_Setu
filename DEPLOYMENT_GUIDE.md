# 🚀 Deployment Guide - Shiksha Setu

## Overview

This guide covers deploying both frontend and backend of Shiksha Setu to production environments.

## Frontend Deployment

### Option 1: Vercel (Recommended)

**Advantages**: Free, fast, serverless, automatic deploys

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to frontend directory
cd shiksha-setu-frontend

# Deploy
vercel

# Or with production settings
vercel --prod
```

**Configuration (vercel.json)**:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_API_URL": "@api_url"
  }
}
```

### Option 2: Netlify

**Advantages**: Free, great UI, environment variables

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy

# Deploy to production
netlify deploy --prod
```

**Configuration (netlify.toml)**:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[env]
  VITE_API_URL = "https://api.shiksha-setu.com"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Option 3: AWS S3 + CloudFront

**Advantages**: Scalable, enterprise-grade, cheap

```bash
# Build the app
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name/

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

### Option 4: Docker + Any Cloud

**Dockerfile**:
```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf**:
```nginx
events {
    worker_connections 1024;
}

http {
    server {
        listen 80;
        server_name _;
        
        root /usr/share/nginx/html;
        index index.html;
        
        location / {
            try_files $uri $uri/ /index.html;
        }
        
        location ~* \.(js|css|png|jpg|jpeg|gif|ico)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
```

## Backend Deployment

### Option 1: Railway

**Advantages**: Easy integration, free tier, good for Spring Boot

```bash
# Install Railway CLI
npm i -g @railway/cli

# Connect to project
railway link

# Deploy
railway up
```

### Option 2: Heroku

**Procfile**:
```
web: java -Dserver.port=$PORT $JAVA_OPTS -jar target/*.jar
```

```bash
# Deploy
git push heroku main
```

### Option 3: AWS Elastic Beanstalk

```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p "Java 21" shiksha-setu-backend

# Deploy
eb create shiksha-setu-env
eb deploy
```

### Option 4: Docker + Kubernetes

**Dockerfile for Backend**:
```dockerfile
FROM openjdk:21-jdk-slim
WORKDIR /app
COPY target/*.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
```

**kubernetes-deployment.yml**:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shiksha-setu-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: shiksha-setu-backend
  template:
    metadata:
      labels:
        app: shiksha-setu-backend
    spec:
      containers:
      - name: shiksha-setu-backend
        image: your-registry/shiksha-setu-backend:latest
        ports:
        - containerPort: 8080
        env:
        - name: SPRING_DATASOURCE_URL
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: url
```

### Option 5: DigitalOcean App Platform

1. Connect GitHub repository
2. Create new app
3. Set environment variables:
   - `SPRING_DATASOURCE_URL`
   - `SPRING_DATASOURCE_USERNAME`
   - `SPRING_DATASOURCE_PASSWORD`
   - `JWT_SECRET`
4. Deploy automatically

## Environment Configuration

### Frontend (.env.production)

```
VITE_API_URL=https://api.shiksha-setu.com
VITE_APP_NAME=Shiksha Setu
VITE_LOG_LEVEL=error
```

### Backend (application-prod.properties)

```properties
# Server
server.port=8080
server.servlet.context-path=/

# Database
spring.datasource.url=jdbc:mysql://prod-db.example.com:3306/shiksha_setu
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=validate

# Security
jwt.secret=${JWT_SECRET}
jwt.expiration=86400000

# Logging
logging.level.root=INFO
logging.level.com.lms=DEBUG

# Mail (if needed)
spring.mail.host=${MAIL_HOST}
spring.mail.port=${MAIL_PORT}
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}
```

## Pre-Deployment Checklist

### Frontend
- [ ] Remove console.logs
- [ ] Test all routes
- [ ] Verify API URL
- [ ] Check responsive design
- [ ] Run `npm run build` successfully
- [ ] Test error handling
- [ ] Check environment variables
- [ ] Verify authentication flow
- [ ] Test image loading

### Backend
- [ ] Run all tests: `mvn test`
- [ ] Check code quality: `mvn findbugs:check`
- [ ] Review logs
- [ ] Test all APIs
- [ ] Verify database migrations
- [ ] Check JWT configuration
- [ ] Verify CORS settings
- [ ] Test error responses
- [ ] Security scan

## Post-Deployment Steps

### 1. Verify Deployment
```bash
# Test frontend
curl https://your-frontend-domain.com

# Test backend
curl https://api.your-domain.com/swagger-ui.html

# Test API
curl https://api.your-domain.com/user/profile
```

### 2. Set Up Monitoring
- [ ] Enable error tracking (Sentry)
- [ ] Set up logs aggregation (LogRocket, ELK)
- [ ] Configure uptime monitoring
- [ ] Enable performance monitoring (Datadog)

### 3. Set Up CI/CD
**GitHub Actions Example**:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy Frontend
        run: |
          cd shiksha-setu-frontend
          npm install
          npm run build
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
      
      - name: Deploy Backend
        run: |
          cd shiksha-setu-backend
          mvn clean package
          # Deploy to Railway, Heroku, etc.
```

### 4. Database Backup
```bash
# MySQL backup
mysqldump -u root -p shiksha_setu > backup.sql

# Restore from backup
mysql -u root -p shiksha_setu < backup.sql
```

## Performance Optimization

### Frontend
- [ ] Enable Gzip compression
- [ ] Minify CSS/JS
- [ ] Lazy load components
- [ ] Optimize images
- [ ] Use CDN for assets

### Backend
- [ ] Enable HTTP/2
- [ ] Use database indexing
- [ ] Enable caching
- [ ] Optimize queries
- [ ] Load balancing

## Security Checklist

### Frontend
- [ ] Remove API keys from code
- [ ] Use HTTPS only
- [ ] Implement CSP headers
- [ ] Validate user input
- [ ] Sanitize output

### Backend
- [ ] Use strong JWT secret
- [ ] Enable HTTPS
- [ ] Implement rate limiting
- [ ] Use prepared statements
- [ ] Validate all inputs
- [ ] Use environment variables
- [ ] Enable CORS properly
- [ ] Use HTTPS for APIs

## DNS Configuration

```
# Frontend (using Vercel)
vercel.shiksha-setu.com CNAME cname.vercel.sh

# Backend (using custom domain)
api.shiksha-setu.com A 123.45.67.89

# SSL Certificate
# Use Let's Encrypt or CloudFlare for free SSL
```

## Rollback Procedure

### Vercel
```bash
vercel rollback --token=YOUR_TOKEN
```

### Git
```bash
git revert <commit-hash>
git push origin main
```

## Cost Estimation

| Service | Frontend | Backend | Database | Monthly |
|---------|----------|---------|----------|---------|
| Vercel | Free | - | - | Free |
| Railway | - | $5-50 | - | $5-50 |
| AWS RDS | - | - | $15+ | $15+ |
| **Total** | Free | $5-50 | $15+ | $20-65 |

## Troubleshooting Deployment

### Frontend Won't Load
1. Check build output
2. Verify build configuration
3. Check environment variables
4. Clear cache

### API Connection Failed
1. Verify API URL
2. Check CORS settings
3. Verify backend is running
4. Check network connectivity

### Database Connection Error
1. Verify connection string
2. Check database is running
3. Verify credentials
4. Check firewall rules

## Support & Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Netlify Documentation](https://docs.netlify.com)
- [Railway Documentation](https://docs.railway.app)
- [AWS Documentation](https://docs.aws.amazon.com)
- [Spring Boot Deployment](https://spring.io/guides/gs/spring-boot-docker/)

---

**Ready to deploy Shiksha Setu! 🚀**
