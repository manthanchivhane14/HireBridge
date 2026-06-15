# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Start the Backend (with Auto-Restart)

```bash
# From the project root directory
# Install nodemon first (one-time setup)
npm install

# Start with auto-restart (recommended)
npm run dev
```

OR start normally:
```bash
mvn spring-boot:run
```

The backend will start on **http://localhost:8080**
- With `npm run dev`: Auto-restarts when Java files change ⚡
- With `mvn spring-boot:run`: Manual restart required

### Step 2: Start the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

The frontend will start on **http://localhost:3000**
- Auto-reloads on file changes
- Hot module replacement enabled

### Step 3: Login and Explore

The application comes with extensive demo data!

**Test Accounts:**

**Job Seeker Account:**
- Email: `jobseeker@example.com`
- Password: `password123`

**Employer Account:**
- Email: `employer@example.com`
- Password: `password123`

**What's Included:**
- 10 realistic companies across different industries
- 15 diverse job postings with detailed descriptions
- Various job types (Full-time, Contract, Remote, Hybrid, On-site)
- Salary ranges from $65K to $180K
- Different experience levels (2-12 years)

## 🎨 Professional UI Features

The application features a modern, professional design:

✨ **Visual Design:**
- Beautiful gradient backgrounds (Purple/Blue theme)
- Smooth animations and transitions
- Card-based layouts with shadows
- Professional typography (Inter font)
- Custom scrollbar styling

🎯 **Interactive Elements:**
- Hover effects on all buttons and cards
- Animated loading states
- Gradient buttons with effects
- Skill tags with hover animations
- Status badges with color coding

📱 **Responsive Design:**
- Works perfectly on desktop, tablet, and mobile
- Adaptive layouts
- Touch-friendly interface

## 📊 Sample Data Included

The application automatically loads:
- ✅ 10 Companies (Tech, Finance, Healthcare, Education, Consulting)
- ✅ 15 Sample Jobs (Various roles and experience levels)
- ✅ 2 Test User Accounts

**Companies Include:**
- Tech Innovations Inc - AI & Cloud Solutions
- Global Systems Corp - Enterprise Software (Fortune 500)
- FinTech Solutions - Blockchain & Finance
- HealthTech Innovations - Digital Health
- CyberSecure Inc - Cybersecurity
- And 5 more diverse companies!

**Job Roles Include:**
- Full Stack, Frontend, Backend Developers
- DevOps, Cloud Architect
- Data Scientist, ML Engineer
- UI/UX Designer, Product Manager
- Blockchain Developer, QA Engineer
- And more!

## 🎯 What You Can Do

### As a Job Seeker:
1. Browse and search jobs
2. Filter by type, location, work mode
3. Save favorite jobs
4. Apply for jobs
5. Track your applications
6. Create and manage your profile
7. View company profiles and reviews

### As an Employer:
1. View dashboard with analytics
2. Post new jobs
3. Manage job listings
4. View applications
5. Create company profile

## 🔧 Troubleshooting

**Port Already in Use?**

Backend (8080):
```bash
# Windows
netstat -ano | findstr :8080
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:8080 | xargs kill -9
```

Frontend (3000):
```bash
# The app will ask if you want to use a different port
# Just press 'Y' to use port 3001
```

**Nodemon Not Working?**
```bash
# Make sure you're in the project root (not frontend folder)
cd portal
npm install
npm run dev
```

**Database Issues?**

Access H2 Console: http://localhost:8080/h2-console
- JDBC URL: `jdbc:h2:mem:jobportaldb`
- Username: `sa`
- Password: (leave empty)

**Frontend Not Loading?**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

## 📱 Features to Try

1. **Register a new account** - Try both Job Seeker and Employer roles
2. **Search for jobs** - Use keywords like "Developer", "Remote", etc.
3. **Save jobs** - Click the heart icon on job cards
4. **Apply for a job** - Fill out the application form
5. **View companies** - Browse the companies directory
6. **Employer Dashboard** - Login as employer to see analytics

## 🎨 Tech Stack

- **Backend:** Spring Boot 3.2.0 + JWT + JPA + DevTools
- **Frontend:** React 18 + Context API + React Router
- **Database:** H2 (in-memory)
- **UI:** Modern CSS with gradients, animations, and Inter font
- **Dev Tools:** Nodemon (auto-restart), Hot Module Replacement

## 📝 API Documentation

Backend API runs on: http://localhost:8080/api

Key endpoints:
- `/api/auth/login` - User login
- `/api/auth/register` - User registration
- `/api/jobs` - Job listings
- `/api/companies` - Company directory
- `/api/applications` - Job applications
- `/api/profile` - User profiles
- `/api/saved-jobs` - Saved jobs

## 🚀 Next Steps

1. Customize the sample data in `DataInitializer.java`
2. Add your own companies and jobs
3. Explore all features
4. Deploy to production (see README.md)

## 💡 Tips

- **Backend Auto-Restart:** Use `npm run dev` - saves time during development
- **Frontend Hot Reload:** Changes appear instantly without refresh
- Use Chrome DevTools to see API calls
- Check browser console for any errors
- Backend logs show in the terminal
- Sample data reloads on every restart
- Explore the professional UI animations and effects

## 🆘 Need Help?

- Check `DEV_GUIDE.md` for detailed development instructions
- Check the main `README.md` for full documentation
- See `nodemon.json` for auto-restart configuration

Happy job hunting! 🎉
