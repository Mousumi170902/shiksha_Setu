# Shiksha Setu - Project Overview

## 🎓 What is Shiksha Setu?

**Shiksha Setu** is a professional online course management system that connects students and mentors. The name "Shiksha Setu" translates to "Education Bridge" in Hindi, symbolizing the connection between learners and educators.

## 🏗️ Architecture

### Full-Stack Application
```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React + Vite)                │
│                                                              │
│  ┌──────────┬────────────┬──────────┬────────────┐         │
│  │ Home     │ Courses    │ Auth     │ Dashboard  │         │
│  └──────────┴────────────┴──────────┴────────────┘         │
│                                                              │
│           Animated UI with Tailwind CSS + Framer Motion     │
└─────────────────────────────────────────────────────────────┘
                            ↕
        ┌───────────────────────────────────────┐
        │    API Gateway & Interceptors         │
        │    (Axios with JWT Authentication)    │
        └───────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                   Backend (Spring Boot 3)                   │
│                                                              │
│  ┌──────────┬────────────┬──────────┬────────────┐         │
│  │ Auth     │ Courses    │ Bookings │ Payments   │         │
│  └──────────┴────────────┴──────────┴────────────┘         │
│                                                              │
│                   Java 21 LTS Upgraded                      │
└─────────────────────────────────────────────────────────────┘
                            ↕
        ┌───────────────────────────────────────┐
        │         MySQL Database                │
        │    (User, Courses, Bookings, etc)    │
        └───────────────────────────────────────┘
```

## 🎯 Key Features

### For Students
- 📚 Browse and search courses
- 💳 Enroll in courses
- 📊 Track learning progress
- 📜 Get certificates
- 💬 Interact with mentors
- ⭐ Rate and review courses

### For Mentors
- 📝 Create and manage courses
- 📊 Manage course sections and topics
- 👥 Track student enrollments
- 📈 View analytics and insights
- 💰 Earn from course sales

### General
- 🔐 Secure authentication with JWT
- 📱 Responsive design (mobile, tablet, desktop)
- ⚡ Fast performance with Vite
- 🎨 Modern, premium UI/UX
- 🔔 Real-time notifications
- 🌍 Multi-language ready

## 📊 Tech Stack Comparison

### Backend (Spring Boot 3)
| Technology | Version | Purpose |
|-----------|---------|---------|
| Java | 21 LTS | Core language |
| Spring Boot | 3.3.1 | Framework |
| Spring Security | 6.x | Authentication |
| Spring Data JPA | 3.x | Database ORM |
| MySQL | 8.x | Database |
| JWT | 0.11.5 | Token auth |
| Swagger/OpenAPI | 2.2.0 | API documentation |

### Frontend (React + Vite)
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.2 | UI library |
| Vite | 5.0 | Build tool |
| Tailwind CSS | 3.4 | Styling |
| Framer Motion | 10.16 | Animations |
| React Router | 6.20 | Navigation |
| Axios | 1.6 | HTTP client |
| Zustand | 4.4 | State management |
| Lucide React | 0.364 | Icons |

## 📁 Complete Project Structure

```
shiksha-setu/
│
├── shiksha-setu-backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/lms/
│   │   │   │   ├── LmsBackendApplication.java
│   │   │   │   ├── config/
│   │   │   │   │   ├── SecurityConfig.java
│   │   │   │   │   ├── SwaggerConfig.java
│   │   │   │   │   └── ApplicationConfig.java
│   │   │   │   ├── controller/
│   │   │   │   │   ├── UserController.java
│   │   │   │   │   ├── CourseController.java
│   │   │   │   │   ├── BookingController.java
│   │   │   │   │   └── CategoryController.java
│   │   │   │   ├── service/
│   │   │   │   │   ├── UserService.java
│   │   │   │   │   ├── CourseService.java
│   │   │   │   │   ├── BookingService.java
│   │   │   │   │   └── PaymentService.java
│   │   │   │   ├── entity/
│   │   │   │   │   ├── User.java
│   │   │   │   │   ├── Course.java
│   │   │   │   │   ├── Booking.java
│   │   │   │   │   └── Category.java
│   │   │   │   ├── dao/
│   │   │   │   │   ├── UserDao.java
│   │   │   │   │   ├── CourseDao.java
│   │   │   │   │   └── BookingDao.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── UserDto.java
│   │   │   │   │   ├── CourseResponseDto.java
│   │   │   │   │   └── BookingRequestDto.java
│   │   │   │   ├── filter/
│   │   │   │   │   └── JwtAuthFilter.java
│   │   │   │   └── exception/
│   │   │   │       └── GlobalExceptionHandler.java
│   │   │   └── resources/
│   │   │       ├── application.properties
│   │   │       └── log4j2-spring.xml
│   │   └── test/
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
│
├── shiksha-setu-frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.js
│   │   │   └── services.js
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   └── index.jsx
│   │   │   └── layout/
│   │   │       ├── Navbar.jsx
│   │   │       ├── Footer.jsx
│   │   │       └── index.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Categories.jsx
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   └── courses/
│   │   │       ├── Courses.jsx
│   │   │       └── CourseDetail.jsx
│   │   ├── store/
│   │   │   └── authStore.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   ├── index.html
│   ├── README.md
│   └── .env
│
├── QUICK_START.md
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- **Backend**: Java 21, MySQL, Maven
- **Frontend**: Node.js 16+, npm/yarn

### Step-by-Step Setup

#### 1. Backend Setup
```bash
cd shiksha-setu-backend

# Configure database in application.properties
# Start MySQL service

# Run the application
./mvnw spring-boot:run
```

#### 2. Frontend Setup
```bash
cd shiksha-setu-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

#### 3. Access Application
- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- API Docs: http://localhost:8080/swagger-ui.html

## 📱 Pages & Routes

### Public Routes
| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | Home | Landing page |
| `/login` | Login | User login |
| `/register` | Register | New user registration |
| `/courses` | Courses | Browse all courses |
| `/course/:id` | CourseDetail | Course details page |
| `/categories` | Categories | Browse categories |

### Protected Routes
| Route | Component | Purpose |
|-------|-----------|---------|
| `/dashboard` | Dashboard | Student dashboard (coming soon) |
| `/mentor-dashboard` | MentorDashboard | Mentor analytics (coming soon) |
| `/profile` | Profile | User profile (coming soon) |
| `/my-courses` | MyCourses | My enrolled courses (coming soon) |

## 🔐 Authentication Flow

```
User Registration/Login
        ↓
Submit Credentials
        ↓
Backend Validates
        ↓
JWT Token Generated
        ↓
Token Stored (Zustand Store)
        ↓
Token Added to API Headers
        ↓
Access Protected Resources
```

## 🎨 UI Components

### Implemented Components
1. **Button** - Primary, secondary, ghost, danger variants
2. **Input** - With icons and error handling
3. **Card** - Glass morphism effect with animations
4. **Badge** - Status badges with colors
5. **Modal** - Animated modal dialogs
6. **LoadingSpinner** - Animated loader
7. **Navbar** - Responsive navigation
8. **Footer** - Social links and quick navigation

## 📊 Database Schema

### Users Table
- userId (PK)
- userName
- userEmail
- userPassword
- userMobileNo
- userRole (student/mentor)
- createdAt

### Courses Table
- courseId (PK)
- courseName
- courseDescription
- coursePrice
- mentorId (FK)
- categoryId (FK)
- courseDuration
- courseStatus

### Bookings Table
- bookingId (PK)
- studentId (FK)
- courseId (FK)
- bookingAmount
- bookingStatus
- bookingDate

### Categories Table
- categoryId (PK)
- categoryName
- categoryDescription

## 🔄 API Communication Flow

```
Frontend (React)
    ↓
Axios Client (with interceptors)
    ↓
JWT Token Injection
    ↓
Backend API
    ↓
Spring Security Filter
    ↓
Controller → Service → Repository
    ↓
Database (MySQL)
```

## 🚀 Deployment

### Frontend Deployment (Vercel, Netlify, AWS S3)
```bash
npm run build
# Deploy dist/ folder
```

### Backend Deployment (AWS EC2, DigitalOcean, Railway)
```bash
./mvnw clean package
java -jar target/lms-backend-0.0.1-SNAPSHOT.jar
```

## 📈 Performance Optimizations

### Frontend
- Code splitting with React Router
- Lazy loading of components
- CSS optimization with Tailwind
- Image optimization with Lucide icons
- Minification in production build

### Backend
- Database indexing
- Query optimization
- Caching strategies
- Pagination for large datasets
- Connection pooling

## 🔍 Monitoring & Logging

### Frontend
- Console logs for debugging
- Error boundaries for error handling
- Sentry integration (optional)

### Backend
- Log4j2 configuration
- Swagger API documentation
- Spring Boot Actuator endpoints

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/new-feature`
2. Make changes and commit: `git commit -m "Add feature"`
3. Push to branch: `git push origin feature/new-feature`
4. Create Pull Request

## 📄 License

MIT License - See LICENSE file for details

## 🎓 Learning Outcomes

By exploring this project, you'll learn:
- Full-stack web development
- Spring Boot best practices
- React Hooks and Context API
- JWT authentication
- RESTful API design
- Database design and SQL
- Responsive design
- Animation with Framer Motion
- State management with Zustand

## 🆘 Troubleshooting

### Common Issues
1. **CORS Error**: Check backend API URL in .env
2. **Database Connection**: Verify MySQL is running
3. **Port Conflicts**: Change ports in config files
4. **Token Expiry**: Re-login to get new token

## 📞 Support

- 📧 Email: support@shiksha-setu.com
- 💬 Issues: GitHub Issues
- 📚 Documentation: README files

---

**Built with passion for better learning experiences! 🎓**
