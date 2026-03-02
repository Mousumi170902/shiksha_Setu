# Local Development Environment Setup

## Prerequisites
- **Node.js** 18+ and npm 9+
- **Java 21** JDK
- **Maven** 3.8+
- **MySQL** 8.0+
- **Git**

---

## 1. Frontend Setup

### Step 1: Navigate to Frontend Directory
```bash
cd shiksha-setu-frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Create Environment File
```bash
# Create .env file
echo 'VITE_API_URL=http://localhost:8080' > .env
```

### Step 4: Start Development Server
```bash
npm run dev
```

**Frontend will be available at:** `http://localhost:5173`

### Step 5: Verify Frontend
- Open browser to `http://localhost:5173`
- Should see the Shiksha Setu home page
- Try navigating to different pages

---

## 2. Backend Setup

### Step 1: Navigate to Backend Directory
```bash
cd shiksha-setu-backend
```

### Step 2: Database Configuration

#### Create Database
```sql
CREATE DATABASE shiksha_setu;
USE shiksha_setu;
```

#### Update Database Connection
Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/shiksha_setu
spring.datasource.username=root
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
```

### Step 3: Generate JWT Secret
```bash
# Generate a random string for JWT secret (use in application.properties)
openssl rand -hex 32
```

Add to `application.properties`:
```properties
jwt.secret=your_generated_secret_here
jwt.expiration=86400000
```

### Step 4: Build Backend
```bash
mvn clean install
```

### Step 5: Run Backend
```bash
mvn spring-boot:run
```

**Backend will be available at:** `http://localhost:8080`

### Step 6: Verify Backend
- Open browser to `http://localhost:8080/swagger-ui.html`
- Should see Swagger API documentation
- Try accessing `/api/category/all` endpoint

---

## 3. Complete Local Setup Script

### Windows (PowerShell)
```powershell
# Frontend setup
cd shiksha-setu-frontend
npm install
@'
VITE_API_URL=http://localhost:8080
'@ | Out-File -Encoding UTF8 .env

# Backend setup (in separate terminal)
cd ..\shiksha-setu-backend
mvn clean install

# Run frontend
cd ..\shiksha-setu-frontend
npm run dev

# Run backend (in another terminal)
cd ..\shiksha-setu-backend
mvn spring-boot:run
```

### macOS/Linux (Bash)
```bash
#!/bin/bash

# Frontend setup
cd shiksha-setu-frontend
npm install
echo "VITE_API_URL=http://localhost:8080" > .env

# Backend setup
cd ../shiksha-setu-backend
mvn clean install

# Run frontend in background
cd ../shiksha-setu-frontend
npm run dev &

# Run backend
cd ../shiksha-setu-backend
mvn spring-boot:run
```

---

## 4. Testing the Complete Setup

### Test Frontend-Backend Connection
1. Open frontend at `http://localhost:5173`
2. Click "Courses" in navigation
3. Should fetch from backend API
4. Check browser console for any errors

### Test Authentication Flow
1. Click "Register" button
2. Fill in registration form
3. Click "Submit"
4. Should see confirmation message
5. Login with credentials

### Test Dashboard Access
1. After login, navigate to Dashboard
2. Should see enrolled courses (if any)
3. Check all data loads correctly

---

## 5. Database Schema

### Auto-Generate with JPA
The backend uses `spring.jpa.hibernate.ddl-auto=update`, which automatically creates/updates tables based on entity classes.

### Key Tables Created
```
- users
- courses
- categories
- course_sections
- course_section_topics
- bookings
- payments
- mentor_details
- addresses
```

### Verify Database
```bash
mysql -u root -p shiksha_setu

# View all tables
SHOW TABLES;

# View table structure
DESCRIBE users;
```

---

## 6. Development Workflows

### Adding New Feature

#### Frontend
```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes to frontend
# e.g., src/pages/NewPage.jsx

# Test changes
npm run dev

# Run linter
npm run lint

# Build to verify
npm run build

# Commit and push
git add .
git commit -m "feat: Add new feature"
git push origin feature/new-feature
```

#### Backend
```bash
# Create feature branch
git checkout -b feature/new-api

# Make changes to backend
# e.g., src/main/java/com/lms/controller/NewController.java

# Build to verify
mvn clean package

# Run tests
mvn test

# Commit and push
git add .
git commit -m "feat: Add new API endpoint"
git push origin feature/new-api
```

### Debugging Frontend
```bash
# Enable verbose logging in browser console
# Open DevTools (F12)
# Check Console tab for errors
# Check Network tab for API calls
# Use React DevTools extension
```

### Debugging Backend
```bash
# Add debug logging to application.properties
logging.level.com.lms=DEBUG
logging.level.org.springframework.web=DEBUG

# Check logs in console
# Add breakpoints and run in debug mode
mvn spring-boot:run -Dspring-boot.run.arguments=--debug
```

---

## 7. Common Issues & Fixes

### Frontend Issues

#### Issue: API calls failing
**Solution:**
```bash
# Check backend is running
# Verify VITE_API_URL in .env
# Check CORS configuration in backend
```

#### Issue: Hot reload not working
**Solution:**
```bash
# Restart Vite server
npm run dev

# Clear node_modules
rm -rf node_modules
npm install
npm run dev
```

#### Issue: Module not found error
**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Backend Issues

#### Issue: Database connection error
**Solution:**
```bash
# Verify MySQL is running
# Check connection string in application.properties
# Verify database and user exist

# Create user if needed
mysql> CREATE USER 'root'@'localhost' IDENTIFIED BY 'password';
mysql> GRANT ALL PRIVILEGES ON shiksha_setu.* TO 'root'@'localhost';
```

#### Issue: Port 8080 already in use
**Solution:**
```bash
# Kill process on port 8080
# Windows PowerShell
Get-Process | Where-Object { $_.ProcessName -match "java" } | Stop-Process -Force

# macOS/Linux
lsof -ti:8080 | xargs kill -9

# Or change port in application.properties
server.port=8081
```

#### Issue: Maven build fails
**Solution:**
```bash
# Clear Maven cache
mvn clean

# Force download dependencies
mvn dependency:resolve

# Full rebuild
mvn clean install -U
```

---

## 8. Performance Tips

### Frontend
```bash
# Check bundle size
npm run build

# Profile performance
# Use React DevTools Profiler tab
# Check Network tab for slow requests
```

### Backend
```bash
# Monitor logs for slow queries
# Add @Transactional(readOnly=true) for read endpoints
# Use pagination for large datasets
```

---

## 9. IDE Setup

### VS Code (Frontend)
Recommended Extensions:
- ES7+ React/Redux/React-Native snippets
- ESLint
- Prettier
- Thunder Client (API testing)
- Tailwind CSS IntelliSense

### IntelliJ IDEA (Backend)
Recommended Plugins:
- Spring Boot
- Spring Boot assistant
- Lombok
- Database Navigator
- Maven Helper

---

## 10. Next Steps

1. ✅ Complete setup of both frontend and backend
2. ✅ Test full authentication flow
3. ✅ Test course browsing and enrollment
4. ✅ Verify dashboard functionality
5. Start implementing additional features
6. Write unit tests
7. Setup staging environment
8. Configure CI/CD pipeline
9. Deploy to production

---

## Support

For issues or questions:
1. Check error messages in console/logs
2. Refer to troubleshooting section
3. Check GitHub Issues
4. Contact development team

---

**Happy Coding! 🚀**
