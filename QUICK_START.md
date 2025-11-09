# 🚀 Quick Start Guide - Internship Connect Rwanda

This is a complete, production-ready internship platform for Rwanda with 4 main modules: Student, Company, School/University, and Admin.

## 📁 Project Structure
```
internship-connect-rwanda/
├── backend/                 # Node.js + Express + MongoDB backend
├── frontend/               # React + Vite frontend
├── nginx/                  # Nginx configuration
├── docker-compose.yml      # Docker deployment configuration
├── README.md              # Detailed documentation
├── DEPLOYMENT.md          # Deployment guide
├── postman_collection.json # API testing collection
└── QUICK_START.md         # This file
```

## ⚡ Option 1: Docker Deployment (Recommended)

### Prerequisites
- Docker and Docker Compose installed

### Steps
1. **Navigate to project directory**
   ```bash
   cd internship-connect-rwanda
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Wait for services to start (2-3 minutes)**

4. **Seed the database with sample data**
   ```bash
   docker-compose exec backend npm run seed
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - Full app with Nginx: http://localhost

### Sample Login Credentials
- **Admin**: `admin@internshipconnect.rw` / `admin123`
- **School**: `ur@ur.ac.rw` / `school123`
- **Company**: `hr@techcompany.rw` / `company123`
- **Student**: `student@ur.ac.rw` / `student123`

---

## 🖥️ Option 2: Manual Development Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB 6.0+

### Backend Setup
1. **Navigate to backend**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file with your MongoDB connection string.

4. **Start backend**
   ```bash
   npm start
   ```
   Backend will run on http://localhost:5000

### Frontend Setup
1. **Open new terminal and navigate to frontend**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start frontend**
   ```bash
   npm run dev
   ```
   Frontend will run on http://localhost:3000

---

## 🎯 Key Features

### Core Modules
- **Student Module**: Registration, profile management, internship browsing, application tracking
- **Company Module**: Company registration, internship posting, applicant management
- **School/University Module**: Student verification, application endorsement, progress tracking
- **Admin Module**: Platform oversight, user approval, content management, analytics

### Enhanced Features
- 🤖 AI-powered internship matching
- 🔔 Real-time notifications
- 💬 Direct messaging system
- 🛡️ Fraud detection
- 📊 Analytics dashboard
- 📱 Mobile-responsive design

---

## 🔧 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Stop existing services
   docker-compose down
   # Or change ports in docker-compose.yml
   ```

2. **Database connection issues**
   ```bash
   # Check MongoDB is running
   docker-compose logs mongodb
   ```

3. **Frontend not loading**
   ```bash
   # Check if backend is running
   curl http://localhost:5000/api/health
   ```

### Getting Help
- Check `README.md` for detailed documentation
- Check `DEPLOYMENT.md` for deployment guides
- Use `postman_collection.json` for API testing

---

## 📞 Support

For technical support or questions about the platform, please refer to the comprehensive documentation in `README.md` and `DEPLOYMENT.md`.

**Ready to transform Rwanda's internship ecosystem! 🇷🇼**

