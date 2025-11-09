# Internship Connect Rwanda - Deployment Guide

## 🚀 Quick Start

This guide will help you deploy the Internship Connect Rwanda platform successfully.

## 📋 Prerequisites

### System Requirements
- **Node.js**: Version 18.0 or higher
- **MongoDB**: Version 5.0 or higher  
- **npm**: Version 8.0 or higher
- **Operating System**: Ubuntu 20.04+ / Windows 10+ / macOS 10.15+

### Development Tools (Optional)
- **Git**: For version control
- **VS Code**: Recommended IDE
- **MongoDB Compass**: For database management

## 🛠️ Installation Steps

### 1. Clone/Extract the Project
```bash
# If using the zip file (recommended)
unzip internship-connect-rwanda-COMPREHENSIVE-FIXED-V2.zip
cd internship-connect-rwanda

# Or if using Git
git clone <repository-url>
cd internship-connect-rwanda
```

### 2. Install MongoDB

#### Ubuntu/Debian:
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package list and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod
```

#### Windows:
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Run the installer and follow the setup wizard
3. MongoDB will start automatically as a Windows service

#### macOS:
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb/brew/mongodb-community
```

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit the .env file with your configuration
nano .env
```

#### Environment Configuration (.env)
```env
# Database
MONGODB_URI=mongodb://localhost:27017/internship-connect
DB_NAME=internship-connect

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Server Configuration
PORT=5000
NODE_ENV=development

# Email Configuration (Optional - for production)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# CORS Configuration
FRONTEND_URL=http://localhost:3000
```

### 4. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Edit the environment file
nano .env.local
```

#### Frontend Environment Configuration (.env.local)
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_BASE_URL=http://localhost:3000

# Environment
REACT_APP_ENV=development

# Optional: Analytics and monitoring
REACT_APP_GOOGLE_ANALYTICS_ID=your-ga-id
```

## 🚀 Running the Application

### Development Mode

#### Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

#### Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Production Mode

#### Backend:
```bash
cd backend
npm run build
npm start
```

#### Frontend:
```bash
cd frontend
npm run build
npm install -g serve
serve -s build -l 3000
```

## 👥 Demo Accounts

The system comes with pre-configured demo accounts for testing:

### Student Account
- **Email**: student@demo.com
- **Password**: demo123
- **Role**: Student

### Company Account  
- **Email**: company@demo.com
- **Password**: demo123
- **Role**: Company

### Admin Account
- **Email**: admin@demo.com  
- **Password**: demo123
- **Role**: Admin

## 🗄️ Database Setup

### Automatic Setup
The application will automatically create the database and collections on first run.

### Manual Setup (Optional)
```bash
# Connect to MongoDB
mongosh

# Create database
use internship-connect

# Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true })
db.internships.createIndex({ "title": "text", "description": "text" })
db.companies.createIndex({ "companyName": "text" })
```

## 🔧 Configuration Options

### Backend Configuration

#### Server Settings
- **Port**: Default 5000, configurable via PORT environment variable
- **CORS**: Configured to allow frontend origin
- **Rate Limiting**: 100 requests per 15 minutes per IP

#### Database Settings
- **Connection**: MongoDB with connection pooling
- **Indexes**: Optimized for search and performance
- **Validation**: Schema validation enabled

#### Security Settings
- **JWT**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds 12
- **Input Validation**: Comprehensive validation middleware

### Frontend Configuration

#### Build Settings
- **React**: Version 18+ with modern features
- **Routing**: React Router v6 for navigation
- **State Management**: Context API for global state

#### UI/UX Settings
- **Responsive Design**: Mobile-first approach
- **Accessibility**: WCAG 2.1 AA compliance
- **Performance**: Code splitting and lazy loading

## 🌐 Production Deployment

### Using PM2 (Recommended)

#### Install PM2:
```bash
npm install -g pm2
```

#### Backend Deployment:
```bash
cd backend
pm2 start ecosystem.config.js
```

#### Frontend Deployment:
```bash
cd frontend
npm run build
pm2 serve build 3000 --name "internship-frontend"
```

### Using Docker (Alternative)

#### Create Dockerfile for Backend:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

#### Create Dockerfile for Frontend:
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Environment-Specific Configurations

#### Development
- Debug logging enabled
- Hot reloading for frontend
- Detailed error messages

#### Staging  
- Production-like environment
- Limited logging
- Error tracking enabled

#### Production
- Optimized builds
- Minimal logging
- Security headers enabled
- SSL/HTTPS required

## 🔒 Security Considerations

### Authentication & Authorization
- JWT tokens with expiration
- Role-based access control
- Password strength requirements
- Account lockout after failed attempts

### Data Protection
- Input sanitization
- SQL injection prevention
- XSS protection
- CSRF protection

### Infrastructure Security
- HTTPS enforcement in production
- Secure headers configuration
- Rate limiting
- File upload restrictions

## 📊 Monitoring & Maintenance

### Health Checks
- Database connectivity monitoring
- API endpoint health checks
- Frontend accessibility monitoring

### Logging
- Application logs with rotation
- Error tracking and alerting
- Performance monitoring

### Backup Strategy
- Daily database backups
- File upload backups
- Configuration backups

## 🐛 Troubleshooting

### Common Issues

#### MongoDB Connection Failed
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Restart MongoDB if needed
sudo systemctl restart mongod
```

#### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

#### Frontend Build Errors
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Permission Errors
```bash
# Fix npm permissions
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

### Performance Optimization

#### Database Optimization
- Regular index maintenance
- Query optimization
- Connection pooling tuning

#### Frontend Optimization  
- Bundle size analysis
- Image optimization
- Caching strategies

#### Backend Optimization
- API response caching
- Database query optimization
- Memory usage monitoring

## 📞 Support

### Documentation
- API documentation available at `/api/docs` when running
- Frontend component documentation in `/frontend/docs`
- Database schema documentation in `/docs/database`

### Getting Help
- Check the troubleshooting section above
- Review application logs for error details
- Ensure all prerequisites are properly installed
- Verify environment configuration

### Maintenance
- Regular dependency updates
- Security patch applications
- Performance monitoring
- Backup verification

---

**Note**: This deployment guide covers the standard installation process. For custom deployments or enterprise environments, additional configuration may be required.

