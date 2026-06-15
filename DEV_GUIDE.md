# Developer Guide - Job Portal Pro

## 🚀 Development Setup with Auto-Restart

### Backend Development (with Nodemon)

**Why Nodemon?**
Nodemon automatically restarts your Spring Boot application when Java files change, saving you time during development.

**Setup:**
```bash
# Install nodemon (first time only)
npm install

# Start with auto-restart
npm run dev
```

**What happens:**
- Watches `src/main/java` directory
- Detects `.java` file changes
- Automatically runs `mvn spring-boot:run`
- 2-second delay to avoid multiple restarts

**Configuration:**
See `nodemon.json` for settings:
```json
{
  "watch": ["src/main/java"],
  "ext": "java",
  "exec": "mvn spring-boot:run",
  "delay": "2000"
}
```

### Frontend Development

**Hot Module Replacement:**
React automatically reloads when you save files.

```bash
cd frontend
npm start
```

**Features:**
- Instant updates without full page reload
- Preserves component state
- Shows errors in browser overlay

## 🎨 UI Design System

### Color Palette
- Primary: `#667eea` → `#764ba2` (Purple gradient)
- Success: `#11998e` → `#38ef7d` (Green gradient)
- Background: `#f5f7fa` → `#c3cfe2` (Light gradient)
- Text: `#2c3e50` (Dark)
- Secondary Text: `#5a6c7d` (Gray)

### Typography
- Font Family: Inter, -apple-system, BlinkMacSystemFont
- Headings: 800 weight, -0.5px letter spacing
- Body: 500 weight, 0.3px letter spacing

### Spacing Scale
- xs: 0.25rem (4px)
- sm: 0.5rem (8px)
- md: 1rem (16px)
- lg: 1.5rem (24px)
- xl: 2rem (32px)
- 2xl: 3rem (48px)

### Border Radius
- Small: 8px
- Medium: 12px
- Large: 20px
- Circle: 50%

### Shadows
- Small: `0 2px 8px rgba(0,0,0,0.1)`
- Medium: `0 4px 20px rgba(0,0,0,0.08)`
- Large: `0 8px 30px rgba(0,0,0,0.12)`
- Hover: `0 12px 40px rgba(102, 126, 234, 0.2)`

## 📝 Development Commands

### Backend
```bash
npm run dev      # Start with auto-restart
npm start        # Start normally
npm run build    # Build JAR file
npm test         # Run tests
```

### Frontend
```bash
npm start        # Development server
npm run build    # Production build
npm test         # Run tests
```

## 🔧 Hot Tips

1. **Backend Changes:** Save Java file → Nodemon restarts automatically
2. **Frontend Changes:** Save React file → Browser updates instantly
3. **Database Reset:** Restart backend to reload sample data
4. **Port Conflicts:** Change ports in application.properties (backend) or .env (frontend)

## 📦 Project Structure

```
portal/
├── src/main/java/          # Backend code
├── src/main/resources/     # Config files
├── frontend/               # React app
├── nodemon.json           # Nodemon config
├── package.json           # Backend npm scripts
└── pom.xml               # Maven config
```

Happy coding! 🎉
