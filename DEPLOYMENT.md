# Deployment Guide - Internship Connect Rwanda

This guide provides detailed instructions for deploying the Internship Connect platform in various environments.

## 🏗️ Deployment Options

### 1. Local Development
### 2. Docker Development
### 3. Production Deployment
### 4. Cloud Deployment (AWS/Azure/GCP)

---

## 1. 🖥️ Local Development Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB 6.0+
- Git

### Step-by-Step Setup

1. **Extract and navigate to project**
   ```bash
   unzip internship-connect-rwanda.zip
   cd internship-connect-rwanda
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```

3. **Configure Backend Environment**
   Edit `backend/.env`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/internship-connect
   JWT_SECRET=your-development-jwt-secret-key
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   ```bash
   # Using MongoDB service
   sudo systemctl start mongod
   
   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:6.0
   ```

5. **Seed Database**
   ```bash
   npm run seed
   ```

6. **Start Backend**
   ```bash
   npm run dev  # Development with nodemon
   # or
   npm start    # Production mode
   ```

7. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env
   ```

8. **Configure Frontend Environment**
   Edit `frontend/.env`:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_NAME=Internship Connect Rwanda
   REACT_APP_ENV=development
   ```

9. **Start Frontend**
   ```bash
   npm run dev  # Development server
   ```

10. **Access Application**
    - Frontend: http://localhost:3000
    - Backend API: http://localhost:5000/api
    - Health Check: http://localhost:5000/api/health

---

## 2. 🐳 Docker Development Setup

### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+

### Quick Start

1. **Extract project**
   ```bash
   unzip internship-connect-rwanda.zip
   cd internship-connect-rwanda
   ```

2. **Configure Environment**
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```

3. **Start Services**
   ```bash
   docker-compose up -d
   ```

4. **Seed Database**
   ```bash
   docker-compose exec backend npm run seed
   ```

5. **View Logs**
   ```bash
   docker-compose logs -f
   ```

6. **Access Application**
   - Full Application: http://localhost (via Nginx)
   - Frontend Only: http://localhost:3000
   - Backend API: http://localhost:5000/api

### Docker Commands

```bash
# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build -d

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Execute commands in containers
docker-compose exec backend npm run seed
docker-compose exec backend npm install new-package

# Remove all data (reset)
docker-compose down -v
```

---

## 3. 🚀 Production Deployment

### Prerequisites
- Ubuntu 20.04+ or CentOS 8+
- Docker and Docker Compose
- Domain name and SSL certificate
- Minimum 4GB RAM, 2 CPU cores

### Production Setup

1. **Server Preparation**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   sudo usermod -aG docker $USER
   
   # Install Docker Compose
   sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

2. **Deploy Application**
   ```bash
   # Upload and extract project
   scp internship-connect-rwanda.zip user@your-server:/opt/
   ssh user@your-server
   cd /opt
   unzip internship-connect-rwanda.zip
   cd internship-connect-rwanda
   ```

3. **Production Environment Configuration**
   
   **Backend (.env)**:
   ```env
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=mongodb://admin:your-secure-password@mongodb:27017/internship-connect?authSource=admin
   JWT_SECRET=your-super-secure-production-jwt-secret-key-min-32-chars
   FRONTEND_URL=https://your-domain.com
   
   # Email Configuration
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=noreply@your-domain.com
   EMAIL_PASS=your-app-password
   
   # Security
   BCRYPT_ROUNDS=12
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

   **Frontend (.env)**:
   ```env
   REACT_APP_API_URL=https://your-domain.com/api
   REACT_APP_NAME=Internship Connect Rwanda
   REACT_APP_ENV=production
   REACT_APP_ENABLE_ANALYTICS=true
   ```

4. **SSL Configuration**
   
   Update `nginx/nginx.conf` for SSL:
   ```nginx
   server {
       listen 443 ssl http2;
       server_name your-domain.com;
       
       ssl_certificate /etc/nginx/ssl/cert.pem;
       ssl_certificate_key /etc/nginx/ssl/key.pem;
       ssl_protocols TLSv1.2 TLSv1.3;
       
       # ... rest of configuration
   }
   
   server {
       listen 80;
       server_name your-domain.com;
       return 301 https://$server_name$request_uri;
   }
   ```

5. **Start Production Services**
   ```bash
   # Create SSL directory
   mkdir -p nginx/ssl
   
   # Copy your SSL certificates
   cp /path/to/your/cert.pem nginx/ssl/
   cp /path/to/your/key.pem nginx/ssl/
   
   # Start services
   docker-compose -f docker-compose.yml up -d
   
   # Seed database
   docker-compose exec backend npm run seed
   ```

6. **Set Up Monitoring**
   ```bash
   # Install monitoring tools
   docker run -d --name watchtower \
     -v /var/run/docker.sock:/var/run/docker.sock \
     containrrr/watchtower
   
   # Set up log rotation
   sudo nano /etc/logrotate.d/docker-containers
   ```

### Production Checklist

- [ ] Environment variables configured for production
- [ ] SSL certificates installed and configured
- [ ] Database backups scheduled
- [ ] Monitoring and alerting set up
- [ ] Firewall configured (ports 80, 443, 22 only)
- [ ] Regular security updates scheduled
- [ ] Log rotation configured
- [ ] Performance monitoring enabled

---

## 4. ☁️ Cloud Deployment

### AWS Deployment

1. **EC2 Instance Setup**
   ```bash
   # Launch EC2 instance (t3.medium or larger)
   # Security Group: Allow ports 22, 80, 443
   
   # Connect and install Docker
   ssh -i your-key.pem ubuntu@your-ec2-ip
   sudo apt update
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   ```

2. **RDS MongoDB Setup**
   ```bash
   # Create MongoDB Atlas cluster or use DocumentDB
   # Update MONGODB_URI in production .env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/internship-connect
   ```

3. **S3 File Storage**
   ```bash
   # Configure S3 bucket for file uploads
   AWS_ACCESS_KEY_ID=your-access-key
   AWS_SECRET_ACCESS_KEY=your-secret-key
   AWS_BUCKET_NAME=internship-connect-files
   AWS_REGION=us-east-1
   STORAGE_TYPE=s3
   ```

4. **CloudFront CDN**
   ```bash
   # Set up CloudFront distribution
   # Point to your EC2 instance or S3 bucket
   ```

### Azure Deployment

1. **Container Instances**
   ```bash
   # Deploy using Azure Container Instances
   az container create \
     --resource-group internship-connect \
     --name internship-connect-app \
     --image your-registry/internship-connect:latest
   ```

2. **Cosmos DB**
   ```bash
   # Use Azure Cosmos DB with MongoDB API
   MONGODB_URI=mongodb://username:password@your-cosmos-account.mongo.cosmos.azure.com:10255/internship-connect?ssl=true
   ```

### Google Cloud Platform

1. **Cloud Run Deployment**
   ```bash
   # Deploy to Cloud Run
   gcloud run deploy internship-connect \
     --image gcr.io/your-project/internship-connect \
     --platform managed \
     --region us-central1
   ```

2. **MongoDB Atlas**
   ```bash
   # Use MongoDB Atlas
   MONGODB_URI=mongodb+srv://username:password@cluster.gcp.mongodb.net/internship-connect
   ```

---

## 🔧 Maintenance

### Database Backup

```bash
# Manual backup
docker-compose exec mongodb mongodump --out /backup

# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec mongodb mongodump --out /backup/backup_$DATE
```

### Updates and Patches

```bash
# Update application
git pull origin main
docker-compose build
docker-compose up -d

# Update dependencies
docker-compose exec backend npm update
docker-compose exec frontend npm update
```

### Performance Monitoring

```bash
# Monitor resource usage
docker stats

# Check logs
docker-compose logs -f --tail=100

# Database performance
docker-compose exec mongodb mongo --eval "db.stats()"
```

### Scaling

```bash
# Scale backend instances
docker-compose up -d --scale backend=3

# Use load balancer
# Update nginx configuration for upstream servers
```

---

## 🚨 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   sudo lsof -i :5000
   sudo kill -9 PID
   ```

2. **MongoDB Connection Issues**
   ```bash
   # Check MongoDB status
   docker-compose logs mongodb
   
   # Reset MongoDB
   docker-compose down
   docker volume rm internship-connect_mongodb_data
   docker-compose up -d
   ```

3. **Frontend Build Issues**
   ```bash
   # Clear npm cache
   npm cache clean --force
   
   # Rebuild node_modules
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **SSL Certificate Issues**
   ```bash
   # Test SSL configuration
   openssl s_client -connect your-domain.com:443
   
   # Renew Let's Encrypt certificates
   certbot renew
   ```

### Performance Issues

1. **Database Optimization**
   ```bash
   # Create indexes
   docker-compose exec mongodb mongo internship-connect --eval "
   db.users.createIndex({email: 1});
   db.internships.createIndex({status: 1, 'applicationProcess.deadline': 1});
   "
   ```

2. **Memory Issues**
   ```bash
   # Increase Node.js memory limit
   NODE_OPTIONS="--max-old-space-size=4096"
   ```

---

## 📞 Support

For deployment support:
- Email: support@internshipconnect.rw
- Documentation: Check README.md and inline comments
- Logs: Always check application logs first

---

**Remember**: Always test deployments in a staging environment before production!

