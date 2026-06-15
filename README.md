# Job Portal Pro - Advanced Full Stack Application

A professional job portal web application similar to Naukri, built with Java Spring Boot backend and React frontend.

## 🚀 Advanced Features

### For Job Seekers
- ✅ User authentication & authorization (JWT)
- ✅ Complete profile management with resume, skills, experience
- ✅ Advanced job search with filters (type, location, work mode)
- ✅ Save/bookmark favorite jobs
- ✅ Apply for jobs with cover letter
- ✅ Track application status
- ✅ View company profiles and reviews
- ✅ Personalized job recommendations

### For Employers
- ✅ Employer dashboard with analytics
- ✅ Post and manage job listings
- ✅ View and manage applications
- ✅ Company profile management
- ✅ Track job views and application counts
- ✅ Application status management

### General Features
- ✅ Company directory with ratings & reviews
- ✅ Advanced search and filtering
- ✅ Responsive modern UI with gradient designs
- ✅ Real-time notifications (toast messages)
- ✅ Role-based access control (Job Seeker, Employer, Admin)
- ✅ Job alerts and notifications
- ✅ Multiple work modes (Remote, Hybrid, On-site)

## 🎨 Professional UI Features

### Modern Design Elements
- ✨ Gradient backgrounds and buttons
- 🎭 Smooth animations and transitions
- 💫 Hover effects and micro-interactions
- 🎨 Professional color scheme (Purple/Blue gradient)
- 📱 Fully responsive design
- 🌊 Custom scrollbar styling
- ⚡ Loading animations
- 🎯 Card-based layouts with shadows

### Enhanced User Experience
- Animated page transitions
- Interactive buttons with gradient effects
- Professional form styling with focus states
- Skill tags with hover effects
- Status badges with color coding
- Empty state designs
- Professional typography (Inter font family)

## 🛠 Tech Stack

### Backend
- Java 17
- Spring Boot 3.2.0
- Spring Security + JWT Authentication
- Spring Data JPA
- Spring Boot DevTools (auto-restart)
- H2 Database (easily switchable to PostgreSQL/MySQL)
- Maven
- Lombok
- Nodemon (for auto-restart during development)

### Frontend
- React 18
- React Router v6
- React Context API (State Management)
- Axios (API calls)
- React Icons
- React Toastify (Notifications)
- Modern CSS with Gradients & Animations
- Inter Font Family
- Hot Module Replacement

## 📋 Prerequisites

- Java 17 or higher
- Node.js 16+ and npm
- Maven 3.6+

## 📊 Extensive Demo Data

The application includes realistic demo data to showcase all features:

### 10 Professional Companies
1. **Tech Innovations Inc** - AI & Cloud Solutions (500-1000 employees)
2. **Digital Solutions Ltd** - Digital Transformation (100-500 employees)
3. **Global Systems Corp** - Enterprise Software, Fortune 500 (10000+ employees)
4. **StartupHub Technologies** - Mobile Apps Startup (50-100 employees)
5. **FinTech Solutions** - Blockchain & Finance (200-500 employees)
6. **HealthTech Innovations** - Digital Healthcare (300-500 employees)
7. **CloudScale Systems** - Cloud Infrastructure (150-300 employees)
8. **DataDriven Analytics** - Big Data & Analytics (100-200 employees)
9. **CyberSecure Inc** - Cybersecurity (200-300 employees)
10. **EduTech Learning** - Online Education (100-150 employees)

### 15 Diverse Job Listings
- **Development:** Full Stack, Frontend, Backend, Mobile (iOS), Blockchain
- **Operations:** DevOps, Cloud Architect, QA Automation
- **Data:** Data Scientist, Machine Learning Engineer
- **Design:** UI/UX Designer
- **Management:** Product Manager, Business Analyst
- **Security:** Cybersecurity Analyst
- **Content:** Content Developer

### Job Details Include:
- Salary ranges: $65K - $180K
- Experience levels: 2-12 years
- Work modes: Remote, Hybrid, On-site
- Job types: Full-time, Contract
- Detailed descriptions, requirements, and responsibilities
- Skills, education requirements
- Multiple openings per job

## 🔧 Installation & Setup

### Backend Setup (with Auto-Restart)

1. Navigate to project root:
```bash
cd portal
```

2. Install nodemon for auto-restart (first time only):
```bash
npm install
```

3. Run with auto-restart (recommended for development):
```bash
npm run dev
```

OR run normally:
```bash
mvn spring-boot:run
```

Backend will start on http://localhost:8080
- With nodemon: Auto-restarts when Java files change
- Without nodemon: Manual restart required

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

Frontend will start on http://localhost:3000
- Auto-reloads on file changes
- Hot module replacement enabled

## 📡 API Endpoints

### Authentication
- POST /api/auth/register - Register new user
- POST /api/auth/login - User login

### Jobs
- GET /api/jobs - Get all jobs
- GET /api/jobs/{id} - Get job by ID
- POST /api/jobs - Create new job (Employer only)
- PUT /api/jobs/{id} - Update job
- DELETE /api/jobs/{id} - Delete job
- GET /api/jobs/search?keyword={keyword} - Search jobs
- GET /api/jobs/company/{companyId} - Get jobs by company

### Applications
- GET /api/applications - Get all applications
- GET /api/applications/{id} - Get application by ID
- POST /api/applications - Submit application
- GET /api/applications/job/{jobId} - Get applications for a job
- PATCH /api/applications/{id}/status - Update application status

### Companies
- GET /api/companies - Get all companies
- GET /api/companies/{id} - Get company by ID
- POST /api/companies - Create company
- PUT /api/companies/{id} - Update company
- GET /api/companies/search?name={name} - Search companies

### Profile
- GET /api/profile/user/{userId} - Get user profile
- POST /api/profile - Create profile
- PUT /api/profile/{id} - Update profile

### Saved Jobs
- GET /api/saved-jobs/user/{userId} - Get saved jobs
- POST /api/saved-jobs - Save a job
- DELETE /api/saved-jobs/user/{userId}/job/{jobId} - Unsave job

### Reviews
- GET /api/reviews/company/{companyId} - Get company reviews
- POST /api/reviews - Create review
- GET /api/reviews/user/{userId} - Get user reviews

## 🗄 Database

H2 in-memory database is used by default. Access H2 console at:
http://localhost:8080/h2-console

Connection details:
- JDBC URL: jdbc:h2:mem:jobportaldb
- Username: sa
- Password: (leave empty)

### Switch to PostgreSQL/MySQL

Update `application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/jobportal
spring.datasource.username=your_username
spring.datasource.password=your_password
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
```

## 🎨 Key Features Explained

### Authentication System
- JWT-based authentication
- Role-based access (JOBSEEKER, EMPLOYER, ADMIN)
- Protected routes and API endpoints
- Persistent login with localStorage

### Profile Management
- Complete job seeker profiles
- Skills, experience, education tracking
- Resume and portfolio links
- Salary expectations and notice period

### Advanced Search
- Keyword-based search
- Filter by job type, location, work mode
- Company-specific job listings
- Skill-based matching

### Saved Jobs
- Bookmark interesting jobs
- Quick access to saved listings
- One-click save/unsave

### Company Profiles
- Detailed company information
- Company ratings and reviews
- Active job listings per company
- Industry and size information

### Employer Dashboard
- Analytics and statistics
- Job performance metrics
- Application management
- Quick actions

## 🚀 Deployment

### Deploy Backend

**Option 1 - JAR file:**
```bash
mvn clean package
java -jar target/job-portal-1.0.0.jar
```

**Option 2 - Docker:**
```bash
docker build -t job-portal-backend .
docker run -p 8080:8080 job-portal-backend
```

**Option 3 - Cloud Platforms:**
- Heroku: `git push heroku main`
- Railway: Connect GitHub repo
- AWS Elastic Beanstalk
- Google Cloud Run

### Deploy Frontend

**Build for production:**
```bash
cd frontend
npm run build
```

**Deploy to:**
- **Netlify**: Drag & drop `build` folder or connect GitHub
- **Vercel**: `vercel --prod`
- **AWS S3 + CloudFront**: Upload build folder
- **Firebase Hosting**: `firebase deploy`

## 📁 Project Structure

```
portal/
├── src/main/java/com/jobportal/
│   ├── model/              # Entity classes
│   │   ├── User.java
│   │   ├── Job.java
│   │   ├── Application.java
│   │   ├── Company.java
│   │   ├── JobSeekerProfile.java
│   │   ├── SavedJob.java
│   │   ├── Review.java
│   │   └── JobAlert.java
│   ├── repository/         # JPA repositories
│   ├── service/            # Business logic
│   ├── controller/         # REST controllers
│   ├── security/           # JWT & Security config
│   ├── dto/                # Data transfer objects
│   └── JobPortalApplication.java
├── src/main/resources/
│   └── application.properties
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── JobList.js
│   │   │   ├── JobDetails.js
│   │   │   ├── Profile.js
│   │   │   ├── SavedJobs.js
│   │   │   ├── Companies.js
│   │   │   ├── CompanyDetails.js
│   │   │   ├── Dashboard.js
│   │   │   └── Applications.js
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── pom.xml
```

## 🔐 Security Notes

### Password Security
- ✅ **BCrypt Hashing:** All passwords are hashed using BCrypt (not stored as plain text)
- ✅ **JWT Authentication:** Secure token-based authentication
- ✅ **Role-Based Access:** Different permissions for Job Seekers and Employers
- ✅ **CORS Protection:** Configured to allow only trusted origins

### Credential Storage
- **Database:** User credentials stored in H2 database with BCrypt hashed passwords
- **Frontend:** JWT tokens stored in browser localStorage
- **See:** `AUTHENTICATION.md` and `CREDENTIALS_STORAGE.md` for detailed information

⚠️ **Important for Production:**
- Implement proper password hashing (BCrypt) ✅ DONE
- Use environment variables for secrets
- Enable HTTPS
- Implement rate limiting
- Add input validation
- Use secure JWT secret keys
- Implement refresh tokens

## 🎯 Future Enhancements

- Email notifications
- Resume parser
- Video interviews
- Chat system
- Advanced analytics
- Payment integration
- Mobile app
- AI-powered job matching

## 📝 License

MIT

## 📚 Additional Documentation

- **AUTHENTICATION.md** - Complete authentication and security guide
- **CREDENTIALS_STORAGE.md** - Quick reference for where credentials are stored
- **DEV_GUIDE.md** - Development setup and tips
- **UI_FEATURES.md** - UI design system documentation
- **WHATS_NEW.md** - Latest features and updates
- **QUICKSTART.md** - Quick start guide

## 👥 Support

For issues and questions, please create an issue in the repository.
