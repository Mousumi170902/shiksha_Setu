# Integration Guide - Payment, Dashboards & More

## Overview
This document covers the integration of payment systems, student/mentor dashboards, and deployment procedures for Shiksha Setu.

## 1. Payment Integration (Razorpay)

### Current Implementation
The `PaymentModal` component currently handles test payments with card details.

### To Integrate Real Razorpay Payments:

#### Step 1: Get Razorpay Credentials
1. Sign up at [razorpay.com](https://razorpay.com)
2. Go to Dashboard → Settings → API Keys
3. Copy Key ID and Key Secret

#### Step 2: Update Environment Variables
```env
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxx
VITE_RAZORPAY_KEY_SECRET=xxxxx
```

#### Step 3: Create Razorpay Integration Component
```jsx
// src/utils/razorpay.js
export const initiateRazorpayPayment = async (orderDetails) => {
  const response = await fetch('/api/payment/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderDetails),
  });

  const { orderId } = await response.json();

  const options = {
    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount: orderDetails.amount * 100, // Convert to paise
    currency: 'INR',
    name: 'Shiksha Setu',
    description: orderDetails.courseName,
    order_id: orderId,
    handler: async (response) => {
      // Verify payment on backend
      await verifyPayment(response);
    },
    prefill: {
      name: orderDetails.studentName,
      email: orderDetails.email,
    },
    theme: { color: '#6366f1' },
  };

  const rzp = new Razorpay(options);
  rzp.open();
};
```

#### Step 4: Backend Payment Endpoints
```
POST /payment/create-order
Body: { courseId, studentId, amount }

POST /payment/verify
Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
```

### Alternative Payment Gateways

#### Google Pay Integration
1. Register at [Google Pay](https://pay.google.com/about)
2. Add credentials to environment
3. Update PaymentModal to handle Google Pay

#### PhonePe Integration
1. Register at [PhonePe Developer](https://developer.phonepe.com)
2. Get API credentials
3. Implement in backend payment endpoint

## 2. Student Dashboard

### Features Implemented
- ✅ Enrolled courses display
- ✅ Progress tracking
- ✅ Learning hours calculation
- ✅ Certificates display
- ✅ Course completion status

### Database Tables Required
```sql
-- Enrollment tracking
CREATE TABLE enrollments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    course_id INT,
    enrollment_date DATETIME,
    progress INT DEFAULT 0,
    status ENUM('in_progress', 'completed'),
    completed_date DATETIME,
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Course progress per section
CREATE TABLE section_progress (
    id INT PRIMARY KEY AUTO_INCREMENT,
    enrollment_id INT,
    section_id INT,
    completed_topics INT,
    total_topics INT,
    watched_minutes INT,
    quiz_score INT,
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id)
);

-- Certificates
CREATE TABLE certificates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT,
    course_id INT,
    issued_date DATETIME,
    certificate_url VARCHAR(500),
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);
```

### Backend Endpoints Required
```
GET /api/booking/student/courses - Get all enrolled courses
GET /api/booking/course/:courseId/progress - Get course progress
GET /api/booking/student/certificates - Get all certificates
GET /api/user/student/stats - Get student statistics
```

## 3. Mentor Dashboard

### Features Implemented
- ✅ Course management
- ✅ Revenue tracking
- ✅ Student analytics
- ✅ Rating display
- ✅ Course performance metrics

### Database Tables Required
```sql
-- Mentor statistics
CREATE TABLE mentor_stats (
    id INT PRIMARY KEY AUTO_INCREMENT,
    mentor_id INT,
    total_courses INT,
    total_students INT,
    total_revenue DECIMAL(10, 2),
    avg_rating DECIMAL(3, 2),
    total_views INT,
    last_updated DATETIME,
    FOREIGN KEY (mentor_id) REFERENCES users(id)
);

-- Course analytics
CREATE TABLE course_analytics (
    id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT,
    date DATE,
    new_enrollments INT,
    total_views INT,
    completion_rate DECIMAL(5, 2),
    avg_rating DECIMAL(3, 2),
    total_revenue DECIMAL(10, 2),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);
```

### Backend Endpoints Required
```
GET /api/course/mentor/courses - Get mentor's courses
GET /api/mentorDetail/stats - Get mentor statistics
GET /api/mentorDetail/analytics/:courseId - Get course analytics
PUT /api/course/:courseId/publish - Publish a course
DELETE /api/course/:courseId - Delete course
```

## 4. API Client Setup

### JWT Token Management
```javascript
// src/api/client.js already handles:
// ✅ Automatic token injection
// ✅ Token refresh on 401
// ✅ Logout on auth failure
```

### Adding New API Endpoints
```javascript
export const newAPI = {
  getAll: () => apiClient.get('/endpoint/all'),
  getById: (id) => apiClient.get(`/endpoint/${id}`),
  create: (data) => apiClient.post('/endpoint/add', data),
  update: (id, data) => apiClient.put(`/endpoint/${id}`, data),
  delete: (id) => apiClient.delete(`/endpoint/${id}`),
};
```

## 5. Deployment Checklist

### Frontend Deployment (Vercel)
- [ ] All components built and tested
- [ ] Environment variables configured
- [ ] API endpoints updated to production
- [ ] ESLint checks passing
- [ ] Build optimization complete
- [ ] Vercel deployment successful
- [ ] Production URL verified

### Backend Deployment (Railway)
- [ ] Maven build successful
- [ ] Database migrations completed
- [ ] Environment variables set
- [ ] API endpoints tested
- [ ] JWT secrets configured
- [ ] CORS configured correctly
- [ ] Railway deployment successful
- [ ] Production API URL verified

### Post-Deployment
- [ ] Test all authentication flows
- [ ] Verify payment processing
- [ ] Check dashboard data loading
- [ ] Monitor error logs
- [ ] Load test critical endpoints
- [ ] Backup database configured
- [ ] CDN cache configured

## 6. Environment Variables Template

### Frontend (.env)
```env
VITE_API_URL=https://api.yourserver.com
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxx
VITE_APP_NAME=Shiksha Setu
NODE_ENV=production
```

### Backend (application.properties)
```properties
# Database
spring.datasource.url=jdbc:mysql://host:3306/shiksha_setu
spring.datasource.username=root
spring.datasource.password=password

# JWT
jwt.secret=your-secret-key
jwt.expiration=86400000

# Mail (for notifications)
spring.mail.host=smtp.gmail.com
spring.mail.username=your-email@gmail.com
spring.mail.password=app-password

# Razorpay
razorpay.key.id=rzp_live_xxxxx
razorpay.key.secret=xxxxx
```

## 7. Testing Integration

### Test Payment Flow
1. Navigate to course detail page
2. Click "Enroll Now"
3. Enter test card details (from payment gateway)
4. Complete payment
5. Verify enrollment in student dashboard

### Test Dashboard
1. Login as student
2. Navigate to `/dashboard/student`
3. Verify enrolled courses load
4. Check progress calculation
5. Verify certificate display

### Test Mentor Dashboard
1. Login as mentor
2. Navigate to `/dashboard/mentor`
3. Verify course statistics
4. Check analytics tab
5. Test course management

## 8. Performance Optimization

### Frontend
```javascript
// Use React.memo for expensive components
export default React.memo(StudentDashboard);

// Lazy load routes
const StudentDashboard = lazy(() => import('./pages/dashboard/StudentDashboard'));

// Optimize images
<img src={course.image} alt={course.title} loading="lazy" />
```

### Backend
```java
// Add caching for frequently accessed data
@Cacheable("courses")
public List<Course> getAllCourses()

// Use pagination for large datasets
Page<Course> courses = courseRepository.findAll(PageRequest.of(0, 10));

// Add database indexes
@Column(columnDefinition = "INDEX")
private Integer mentorId;
```

## 9. Monitoring & Logging

### Frontend Monitoring (Sentry)
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: process.env.VITE_SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

### Backend Logging
```java
private static final Logger logger = LoggerFactory.getLogger(CourseController.class);

logger.info("Course created: {}", courseId);
logger.error("Payment processing failed", e);
```

## 10. Support & Troubleshooting

### Payment Not Processing
1. Check Razorpay credentials
2. Verify amount calculation (paise vs rupees)
3. Check API endpoint connectivity
4. Review error logs

### Dashboard Not Loading
1. Verify authentication token
2. Check API endpoint availability
3. Verify database queries
4. Check browser console for errors

### Deployment Failures
1. Check GitHub Actions logs
2. Verify environment variables
3. Test build locally
4. Check platform logs (Vercel/Railway)

## Next Steps

1. **Implement Real Payments** - Follow Razorpay integration steps
2. **Set up Monitoring** - Add Sentry or similar
3. **Configure Backups** - Database daily backups
4. **Set up CDN** - For static asset delivery
5. **Create Admin Dashboard** - For system management
6. **Implement Analytics** - Track user behavior
7. **Add Email Notifications** - For course updates
8. **Create Mobile App** - React Native frontend

For detailed implementation, refer to specific documentation files or contact the development team.
