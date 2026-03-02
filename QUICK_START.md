# Shiksha Setu - Quick Start Guide

## 🎯 Overview

Shiksha Setu is a full-stack Learning Management System (LMS) with:
- **Backend**: Spring Boot 3 with Java 21
- **Frontend**: React + Vite with premium UI/UX

## 🚀 Quick Setup

### 1. Backend Setup

```bash
# Navigate to backend
cd shiksha-setu-backend

# Start the backend (requires Java 21 and MySQL)
./mvnw spring-boot:run

# Backend will run at http://localhost:8080
```

**Backend Requirements:**
- Java 21 LTS
- MySQL database
- Maven

### 2. Frontend Setup

```bash
# Navigate to frontend
cd shiksha-setu-frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Frontend will run at http://localhost:5173
```

**Frontend Requirements:**
- Node.js 16+
- npm or yarn

## 📋 Frontend Features Implemented

### ✅ Completed
- [x] Modern, responsive UI with Tailwind CSS
- [x] Glass morphism design components
- [x] Authentication (Login/Register)
- [x] Course listing with search
- [x] Course details page
- [x] Smooth animations with Framer Motion
- [x] API integration with Axios
- [x] State management with Zustand
- [x] Protected routes
- [x] Toast notifications
- [x] Professional navbar and footer

### 🔄 In Progress / Coming Soon
- [ ] Student Dashboard with course progress
- [ ] Mentor Dashboard with analytics
- [ ] Booking/Enrollment system UI
- [ ] Payment gateway integration
- [ ] Video player component
- [ ] Course sections and topics display
- [ ] User profile management
- [ ] Discussion forums
- [ ] Certificates generation

## 📂 Project Structure

```
shiksha-setu/
├── shiksha-setu-backend/          # Spring Boot backend
│   ├── src/
│   ├── pom.xml
│   └── ...
│
└── shiksha-setu-frontend/         # React + Vite frontend
    ├── src/
    │   ├── api/                   # API services
    │   ├── components/            # React components
    │   ├── pages/                 # Page components
    │   ├── store/                 # Zustand stores
    │   └── App.jsx
    ├── package.json
    └── ...
```

## 🎨 Design System

### Colors
- **Primary**: Indigo (#6366f1)
- **Secondary**: Purple (#8b5cf6)
- **Accent**: Pink (#ec4899)

### Components
- Buttons (4 variants)
- Inputs with icon support
- Cards with hover effects
- Badges
- Modal dialogs
- Loading spinners

### Animations
- Page transitions
- Button interactions
- Card hovers
- Loading animations
- Scroll animations

## 🔗 API Endpoints

### Authentication
- `POST /user/register` - Create account
- `POST /user/login` - Login user
- `GET /user/profile` - Get profile

### Courses
- `GET /course/all` - List all courses
- `GET /course/{id}` - Get course details
- `POST /course/add` - Create course
- `PUT /course/{id}` - Update course

### Bookings
- `POST /booking/add` - Enroll in course
- `GET /booking/my-bookings` - Get user's bookings
- `PUT /booking/{id}/status` - Update booking

See [Backend Documentation](../shiksha-setu-backend/README.md) for full API reference.

## 🔧 Configuration

### Environment Variables (.env)
```
VITE_API_URL=http://localhost:8080
```

### Backend Configuration
Update `application.properties`:
```properties
server.port=8080
spring.datasource.url=jdbc:mysql://localhost:3306/shiksha_setu
spring.datasource.username=root
spring.datasource.password=your_password
```

## 📱 Responsive Breakpoints

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## 🧪 Testing

### Frontend Testing
```bash
npm run lint
```

### Backend Testing
```bash
./mvnw test
```

## 📦 Building for Production

### Frontend Build
```bash
npm run build

# Output in dist/ folder
npm run preview  # Test production build
```

### Backend Build
```bash
./mvnw clean package

# JAR file in target/ folder
java -jar target/lms-backend-0.0.1-SNAPSHOT.jar
```

## 🐛 Common Issues & Solutions

### Issue: CORS Error
**Solution**: Ensure backend is running and `.env` API URL is correct

### Issue: 401 Unauthorized
**Solution**: Login again, token might have expired

### Issue: Port Already in Use
**Solution**: 
```bash
# Change port in vite.config.js or backend properties
```

### Issue: MySQL Connection Error
**Solution**: 
- Check MySQL is running
- Verify database exists: `shiksha_setu`
- Check credentials in `application.properties`

## 📞 Support & Contact

For issues or questions:
- Check the README files in each folder
- Review the API documentation
- Check console logs for errors

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion)
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)

## 📝 Development Workflow

1. **Create branch**: `git checkout -b feature/new-feature`
2. **Make changes**: Update code
3. **Commit**: `git commit -m "Add new feature"`
4. **Push**: `git push origin feature/new-feature`
5. **Create PR**: Submit pull request

## 🚀 Next Steps

1. Setup backend database
2. Configure API endpoints
3. Run backend server
4. Install frontend dependencies
5. Start frontend dev server
6. Begin development!

---

**Happy Learning! 🎓**
