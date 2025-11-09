# Internship Connect Rwanda

A comprehensive nationwide internship platform for Rwanda, inspired by MIFOTRA e-Recruitment workflows. This platform connects students, companies, schools/universities, and administrators in a seamless internship ecosystem.

## 🌟 Features

### Core Modules
- **Student Module**: Registration, profile management, internship browsing, application tracking
- **Company Module**: Company registration, internship posting, applicant management, hiring workflow
- **School/University Module**: Student verification, application endorsement, progress tracking
- **Admin Module**: Platform oversight, user approval, content management, analytics

### Enhanced Features
- **AI-Powered Matching**: Intelligent internship recommendations and candidate ranking
- **Real-time Notifications**: WebSocket-based instant updates
- **Fraud Detection**: Automated profile verification and policy compliance
- **Messaging System**: Direct communication between all user types
- **Analytics Dashboard**: Comprehensive reporting and insights
- **Mobile-First Design**: Responsive PWA support for low connectivity areas

## 🏗️ Architecture

### Technology Stack
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js + MongoDB
- **Real-time**: Socket.IO for WebSocket communication
- **Authentication**: JWT with role-based access control
- **Deployment**: Docker + Docker Compose + Nginx

### Security Features
- Role-based access control (RBAC)
- Data encryption for sensitive information
- Rate limiting and DDoS protection
- Input validation and sanitization
- Audit logging for all critical actions
- Two-factor authentication support

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB 6.0+
- Docker and Docker Compose (optional)

### Option 1: Docker Deployment (Recommended)

1. **Clone and navigate to the project**
   ```bash
   unzip internship-connect-rwanda.zip
   cd internship-connect-rwanda
   ```

2. **Configure environment variables**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   # Edit the .env files with your configuration
   ```

3. **Start with Docker Compose**
   ```bash
   docker-compose up -d
   ```

4. **Seed the database**
   ```bash
   docker-compose exec backend npm run seed
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api
   - Full application: http://localhost (via Nginx)

### Option 2: Manual Setup

1. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Configure your .env file
   npm run seed  # Seed database with sample data
   npm start     # or npm run dev for development
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   # Configure your .env file
   npm run dev   # Development server 
   # or npm run build && npm run preview for production
   ```

## 📋 Sample Login Credentials

After seeding the database, you can use these credentials:

- **Admin**: admin@internshipconnect.rw / admin123
- **School**: ur@ur.ac.rw / school123
- **Company**: hr@techcompany.rw / company123
- **Student**: student@ur.ac.rw / student123

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/internship-connect
JWT_SECRET=your-super-secret-jwt-key
FRONTEND_URL=http://localhost:3000
# See backend/.env.example for complete configuration
```

#### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=Internship Connect Rwanda
# See frontend/.env.example for complete configuration
```

## 📊 Database Schema

### Core Collections
- **users**: Base user information for all roles
- **students**: Student-specific profiles and academic information
- **companies**: Company profiles and business information
- **schools**: Educational institution profiles
- **admins**: Administrator accounts and permissions
- **internships**: Internship postings and requirements
- **applications**: Student applications and status tracking
- **notifications**: Real-time notification system
- **messages**: Direct messaging between users

## 🔌 API Documentation

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/change-password` - Change password

### Students
- `POST /api/students/register` - Student registration
- `GET /api/students/profile` - Get student profile
- `PUT /api/students/profile` - Update student profile

### Companies
- `POST /api/companies/register` - Company registration
- `GET /api/companies/profile` - Get company profile
- `POST /api/internships` - Create internship posting

### AI Matching
- `GET /api/matching/recommendations` - Get internship recommendations
- `GET /api/matching/internship/:id/candidates` - Get ranked candidates
- `POST /api/matching/calculate` - Calculate match score

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `PUT /api/admin/users/:id/approve` - Approve user registration
- `GET /api/admin/reports` - Generate platform reports

**Complete API documentation is available in the Postman collection** (`postman_collection.json`)

## 🧪 Testing

### Using Postman
1. Import `postman_collection.json` into Postman
2. Set the `baseUrl` variable to your API endpoint
3. Login using the sample credentials to get an auth token
4. Test all endpoints with the provided examples

### Manual Testing
1. Start the application using Docker or manual setup
2. Register new users through the frontend
3. Test the complete workflow from registration to internship completion

## 🚀 Deployment

### Production Deployment

1. **Update environment variables for production**
   ```bash
   # Update backend/.env
   NODE_ENV=production
   MONGODB_URI=your-production-mongodb-uri
   JWT_SECRET=your-production-jwt-secret
   
   # Update frontend/.env
   REACT_APP_API_URL=https://your-api-domain.com/api
   ```

2. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.yml up -d
   ```

3. **Set up SSL (recommended)**
   - Update nginx configuration with SSL certificates
   - Use Let's Encrypt for free SSL certificates

### Scaling Considerations
- Use MongoDB Atlas for managed database
- Implement Redis for session storage and caching
- Use CDN for static assets
- Set up load balancing for multiple backend instances
- Monitor with tools like PM2 or Docker Swarm

## 📁 Project Structure

```
internship-connect-rwanda/
├── backend/                 # Node.js + Express backend
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Authentication & validation
│   ├── utils/              # Utility functions (AI, fraud detection)
│   ├── scripts/            # Database seeding and maintenance
│   └── uploads/            # File upload directory
├── frontend/               # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts (Auth, Notifications)
│   │   ├── services/       # API service functions
│   │   └── utils/          # Frontend utilities
│   └── public/             # Static assets
├── nginx/                  # Nginx configuration
├── docker-compose.yml      # Docker orchestration
├── postman_collection.json # API testing collection
└── README.md              # This file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Email: support@internshipconnect.rw
- Phone: +250788123456
- Documentation: Check the inline code comments and API documentation

## 🙏 Acknowledgments

- Inspired by Rwanda's MIFOTRA e-Recruitment portal workflows
- Built for the nationwide internship ecosystem in Rwanda
- Designed to support thousands of concurrent users across all provinces

---

**Internship Connect Rwanda** - Bridging the gap between education and employment in Rwanda 🇷🇼

#   I n t e r n s h i p C o n n e c t  
 