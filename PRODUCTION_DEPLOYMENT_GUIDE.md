# Production Deployment Guide

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Browser                          │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌──────────────────────────────────────────────────────────────┐
│              Vercel (Frontend Hosting)                       │
│  - React SPA                                                 │
│  - Global CDN                                                │
│  - Automatic HTTPS                                           │
│  - Auto-scaling                                              │
└────────────────────────┬─────────────────────────────────────┘
                         │ API Calls
                         ▼
┌──────────────────────────────────────────────────────────────┐
│              Railway (Backend Hosting)                       │
│  - Java Spring Boot                                          │
│  - MySQL Database                                            │
│  - Environment Configuration                                 │
│  - 24/7 Uptime                                               │
└──────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Pre-Deployment Preparation

### 1.1 Code Verification

```bash
# Frontend
cd shiksha-setu-frontend
npm run lint          # Check code quality
npm run build         # Build production bundle
du -sh dist/          # Check bundle size

# Backend
cd shiksha-setu-backend
mvn clean package     # Build with all tests
ls -lh target/*.jar   # Check JAR size
```

### 1.2 Environment Configuration

#### Frontend Production .env
```env
VITE_API_URL=https://api.shiksha-setu.com
VITE_APP_NAME=Shiksha Setu
NODE_ENV=production
```

#### Backend Production Properties
```properties
# Server
server.port=8080
spring.application.name=shiksha-setu-backend

# Database
spring.datasource.url=jdbc:mysql://your-db-host:3306/shiksha_setu
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false

# JWT
jwt.secret=${JWT_SECRET}
jwt.expiration=86400000

# Logging
logging.level.com.lms=INFO
logging.level.org.springframework=WARN

# File Upload
file.upload.dir=${UPLOAD_DIR}

# Mail Configuration
spring.mail.host=${MAIL_HOST}
spring.mail.port=${MAIL_PORT}
spring.mail.username=${MAIL_USERNAME}
spring.mail.password=${MAIL_PASSWORD}

# Razorpay
razorpay.key.id=${RAZORPAY_KEY_ID}
razorpay.key.secret=${RAZORPAY_KEY_SECRET}
```

---

## Phase 2: Frontend Deployment (Vercel)

### 2.1 Create Vercel Account & Project

1. **Sign up at [vercel.com](https://vercel.com)**
2. **Connect GitHub repository**
3. **Import project and configure**

### 2.2 Deploy Frontend

```bash
# Option 1: Deploy via Vercel CLI
npm i -g vercel
cd shiksha-setu-frontend
vercel --prod

# Option 2: Deploy via GitHub
git push origin main
# Vercel automatically triggers deployment
```

### 2.3 Configure Vercel Settings

**Settings → General**
- Root Directory: `shiksha-setu-frontend`
- Build Command: `npm run build`
- Output Directory: `dist`

**Settings → Environment Variables**
```
VITE_API_URL=https://api.shiksha-setu.com
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxx
```

**Settings → Domains**
- Add custom domain: `app.shiksha-setu.com`
- Configure SSL/TLS: Automatic
- Setup www redirect

### 2.4 Verify Frontend Deployment

- [ ] Site loads without errors
- [ ] All pages accessible
- [ ] API calls successful
- [ ] Authentication working
- [ ] Responsiveness verified
- [ ] Performance acceptable
- [ ] SEO tags present

---

## Phase 3: Backend Deployment (Railway)

### 3.1 Create Railway Account & Project

1. **Sign up at [railway.app](https://railway.app)**
2. **Create new project**
3. **Connect GitHub repository**

### 3.2 Configure Railway

**Service Configuration**
- Build: Maven
- Start Command: `java -jar target/shiksha-setu-backend-*.jar`
- Port: `8080`

**Environment Variables**
```
DB_HOST=your-mysql-host.com
DB_USERNAME=root
DB_PASSWORD=secure_password
DB_NAME=shiksha_setu

JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_EXPIRATION=86400000

RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=xxxxx

MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=app-password

UPLOAD_DIR=/app/uploads
```

### 3.3 Deploy Backend

```bash
# Option 1: Deploy via Railway CLI
npm i -g @railway/cli
railway login
cd shiksha-setu-backend
railway deploy --prod

# Option 2: Connect GitHub
# Railway automatically deploys on push to main
```

### 3.4 Setup Custom Domain

- Add domain in Railway: `api.shiksha-setu.com`
- Configure DNS: Point to Railway's nameservers
- Wait for SSL certificate (automated)

### 3.5 Verify Backend Deployment

- [ ] API accessible at `https://api.shiksha-setu.com`
- [ ] Health check endpoint responds
- [ ] Database connection working
- [ ] JWT tokens generated correctly
- [ ] Swagger docs accessible
- [ ] No error logs
- [ ] Performance metrics good

---

## Phase 4: Database Setup

### 4.1 Create MySQL Database

#### Option 1: Use Railway MySQL Service
```bash
# In Railway dashboard
1. Create new MySQL service
2. Configure resources (2GB recommended)
3. Get connection string
4. Add to backend environment variables
```

#### Option 2: Use External Database
```bash
# Create database and user
mysql -u root -p
CREATE DATABASE shiksha_setu;
CREATE USER 'shiksha_user'@'%' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON shiksha_setu.* TO 'shiksha_user'@'%';
FLUSH PRIVILEGES;
```

### 4.2 Initialize Database

```bash
# Backend will auto-create tables (ddl-auto=validate ensures safety)
# First deployment may need:
# 1. Run migrations manually
# 2. Or set ddl-auto=update temporarily

# Or use Liquibase/Flyway for version control
```

### 4.3 Backup Configuration

```bash
# Automatic daily backups
# Store in: AWS S3 / Azure Blob / Google Cloud Storage
```

---

## Phase 5: SSL/TLS Configuration

### 5.1 Vercel SSL (Automatic)
- ✅ Automatic for vercel.com domains
- ✅ Custom domain SSL available
- No action required

### 5.2 Railway SSL (Automatic)
- ✅ Automatic SSL for Railway domains
- ✅ Custom domain SSL via DNS
- Configure CNAME record

### 5.3 SSL Verification

```bash
# Test SSL configuration
curl -I https://app.shiksha-setu.com
curl -I https://api.shiksha-setu.com

# Should show: HTTP/2 200
```

---

## Phase 6: CORS & Security Configuration

### 6.1 Backend CORS Setup

```java
@Configuration
@EnableWebMvc
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("https://app.shiksha-setu.com")
            .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(true)
            .maxAge(3600);
    }
}
```

### 6.2 Security Headers

```java
@Configuration
public class SecurityHeadersConfig {
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http.headers()
            .xssProtection()
            .and()
            .contentSecurityPolicy("default-src 'self'")
            .and()
            .frameOptions().DENY();
        return http.build();
    }
}
```

### 6.3 Environment Variables Security

- ✅ Never commit `.env` files
- ✅ Use platform secrets management
- ✅ Rotate keys regularly
- ✅ Audit access logs

---

## Phase 7: Monitoring & Logging

### 7.1 Frontend Monitoring (Sentry)

```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://xxxxx@sentry.io/xxxxx",
  environment: "production",
  tracesSampleRate: 0.1,
});
```

### 7.2 Backend Logging (Datadog/New Relic)

```properties
# application.properties
logging.level.com.lms=INFO
logging.pattern.console=%d{yyyy-MM-dd HH:mm:ss} - %msg%n
logging.file.name=/var/log/app/app.log
```

### 7.3 Database Monitoring

- Monitor query performance
- Track connection pool usage
- Setup alerts for slow queries
- Monitor disk space

### 7.4 API Monitoring

```bash
# Monitor with tools like:
# - Datadog
# - New Relic
# - AWS CloudWatch
# - Google Cloud Monitoring

# Setup alerts for:
# - High error rates (> 5%)
# - Response time (> 2s)
# - Service unavailability
# - Database disconnects
```

---

## Phase 8: Performance Optimization

### 8.1 Frontend Optimization

```javascript
// Enable gzip compression
// Already enabled on Vercel

// Optimize bundle
npm run build

// Check bundle analysis
npm run build:analyze

// Expected sizes:
// main.js < 500KB
// vendor.js < 300KB
```

### 8.2 Backend Optimization

```java
// Enable query caching
@Cacheable("courses")
public List<Course> getAllCourses()

// Use pagination
Page<Course> courses = courseRepository.findAll(PageRequest.of(0, 10));

// Database indexes
@Column(columnDefinition = "INDEX")
private Integer mentorId;

// Connection pooling
spring.datasource.hikari.maximum-pool-size=20
```

### 8.3 CDN Configuration

```javascript
// Vercel CDN - Automatic
// Images cached globally
// Static assets served from edge

// Additional: Use image optimization
<img src={imageUrl} loading="lazy" alt="description" />
```

---

## Phase 9: Testing Before Launch

### 9.1 Functional Testing

```bash
# Test all critical flows:
- [ ] User registration
- [ ] User login
- [ ] Course browsing
- [ ] Course enrollment
- [ ] Payment processing
- [ ] Dashboard access
- [ ] Profile management
```

### 9.2 Performance Testing

```bash
# Use tools like:
# - Lighthouse (Browser)
# - Artillery (Load testing)
# - JMeter (Backend testing)

# Targets:
# - Frontend: Lighthouse > 90
# - Backend: Response time < 500ms
# - 99th percentile < 2s
```

### 9.3 Security Testing

```bash
# Security checklist:
- [ ] SQL injection protected
- [ ] XSS protection enabled
- [ ] CSRF tokens present
- [ ] Rate limiting configured
- [ ] Authentication tokens secure
- [ ] Password hashing (bcrypt)
- [ ] No sensitive data in logs
```

---

## Phase 10: Launch Checklist

### Pre-Launch
- [ ] All tests passing
- [ ] Performance acceptable
- [ ] Security verified
- [ ] Database backed up
- [ ] Monitoring configured
- [ ] Alerting setup
- [ ] Documentation updated

### Post-Launch
- [ ] Monitor error logs
- [ ] Check performance metrics
- [ ] Verify user signups
- [ ] Monitor payment processing
- [ ] Track server resources
- [ ] Review feedback

---

## Phase 11: Post-Deployment Maintenance

### Daily Tasks
- [ ] Check error logs
- [ ] Monitor uptime
- [ ] Review performance metrics
- [ ] Check user feedback

### Weekly Tasks
- [ ] Security updates check
- [ ] Database optimization
- [ ] Backup verification
- [ ] Performance analysis

### Monthly Tasks
- [ ] Security audit
- [ ] Cost optimization
- [ ] Feature performance review
- [ ] User analytics review

---

## Troubleshooting

### Frontend Not Loading
```bash
# Check Vercel deployment
# 1. Go to Vercel dashboard
# 2. Check build logs
# 3. Verify environment variables
# 4. Check custom domain configuration
```

### API Calls Failing
```bash
# Check Railway deployment
# 1. Verify API URL in frontend
# 2. Check CORS configuration
# 3. Verify database connection
# 4. Check API logs in Railway
```

### Database Connection Error
```bash
# 1. Verify connection string
# 2. Check database credentials
# 3. Verify network access
# 4. Check firewall rules
```

### Payment Processing Fails
```bash
# 1. Verify Razorpay credentials
# 2. Check API keys
# 3. Review transaction logs
# 4. Test with test credentials
```

---

## Rollback Procedure

### Frontend Rollback
```bash
# Vercel - Automatic rollback available
# 1. Go to Deployments
# 2. Select previous version
# 3. Click "Promote to Production"
```

### Backend Rollback
```bash
# Railway - Automatic rollback available
# 1. Go to Deployments
# 2. Select previous build
# 3. Click "Rollback"
```

---

## Support & Resources

### Documentation
- [Vercel Docs](https://vercel.com/docs)
- [Railway Docs](https://railway.app/docs)
- [Spring Boot Docs](https://spring.io/projects/spring-boot)
- [React Docs](https://react.dev)

### Monitoring Tools
- [Sentry](https://sentry.io) - Error tracking
- [Datadog](https://www.datadoghq.com) - Monitoring
- [New Relic](https://newrelic.com) - APM
- [Vercel Analytics](https://vercel.com/analytics)

### Emergency Contacts
- DevOps Team: devops@shiksha-setu.com
- Database Team: db-support@shiksha-setu.com
- Security Team: security@shiksha-setu.com

---

**Deployment Status: Ready for Production 🚀**

For any issues, refer to specific phase documentation or contact the DevOps team.
