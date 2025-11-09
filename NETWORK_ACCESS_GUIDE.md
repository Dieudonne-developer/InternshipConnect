# Network Access Guide

This guide explains how to access the Internship Connect Rwanda platform from any device on the network.

## 🌐 Network Configuration

The application has been configured to be accessible from any device on the same network using the IP address: **172.16.12.113**

## 📝 Access URLs

After starting the application with Docker Compose, you can access it using:

### Main Application (via Nginx)
```
http://172.16.12.113:80
```
or simply
```
http://172.16.12.113
```

### Direct Access (Alternative)
- **Frontend**: `http://172.16.12.113:3000`
- **Backend API**: `http://172.16.12.113:5000/api`
- **MongoDB**: `mongodb://172.16.12.113:27017`
- **Redis**: `172.16.12.113:6379`

## 🚀 Starting the Application

1. **Navigate to the project directory**:
   ```bash
   cd "C:\Users\Jean Dieudonne\Music\gr\gr"
   ```

2. **Start with Docker Compose**:
   ```bash
   docker-compose up -d
   ```

3. **Check if containers are running**:
   ```bash
   docker-compose ps
   ```

4. **View logs** (optional):
   ```bash
   docker-compose logs -f
   ```

## 📱 Accessing from Other Devices

### From the Same Network

1. **Find the device IP on your network** (should be 172.16.12.113)
2. **Open a web browser on any device** (phone, tablet, laptop)
3. **Navigate to**: `http://172.16.12.113`
4. **You should see the application loading**

### Troubleshooting Network Access

#### 1. Check if port is listening on the IP:
```bash
netstat -an | findstr "172.16.12.113"
```

#### 2. Check firewall settings:
Windows Firewall should allow port 80, 443, 3000, and 5000

#### 3. Verify IP address:
```bash
ipconfig
```
Look for your IP address in the network adapter section

#### 4. Test connectivity from another device:
```bash
ping 172.16.12.113
```

## 🔧 Configuration Details

### Modified Files

1. **nginx/nginx.conf**
   - Changed `listen 80;` to bind to specific IP
   - Added `server_name 172.16.12.113 localhost;`

2. **nginx/default.conf**
   - Updated server configuration for network access

3. **docker-compose.yml**
   - Updated all port bindings to use the IP address
   - Modified environment variables to reference the IP
   - Updated FRONTEND_URL and REACT_APP_API_URL

### Port Mappings

| Service | Internal Port | External Port | Access URL |
|---------|--------------|---------------|------------|
| Nginx | 80 | 80 | http://172.16.12.113 |
| Nginx | 443 | 443 | https://172.16.12.113 |
| Frontend | 3000 | 3000 | http://172.16.12.113:3000 |
| Backend | 5000 | 5000 | http://172.16.12.113:5000 |
| MongoDB | 27017 | 27017 | mongodb://172.16.12.113:27017 |
| Redis | 6379 | 6379 | 172.16.12.113:6379 |

## 🔒 Security Considerations

### For Development/Testing
- Ports are exposed to the network
- Default credentials are in use
- No SSL/TLS encryption

### For Production
1. **Use a reverse proxy** (Nginx is configured)
2. **Enable SSL/TLS** certificates
3. **Change default passwords**
4. **Implement firewall rules**
5. **Use strong JWT secrets**
6. **Enable CORS restrictions** to specific domains

## 📋 Quick Start Commands

### Start the application:
```bash
docker-compose up -d
```

### Stop the application:
```bash
docker-compose down
```

### Restart the application:
```bash
docker-compose restart
```

### View logs:
```bash
docker-compose logs -f
```

### Rebuild after changes:
```bash
docker-compose up -d --build
```

## 🌍 Accessing from Different Device Types

### From Windows PC/Laptop
1. Open any web browser (Chrome, Firefox, Edge)
2. Type: `http://172.16.12.113`
3. Press Enter

### From Mobile Phone (iOS/Android)
1. Ensure phone is on the same WiFi network
2. Open browser
3. Navigate to: `http://172.16.12.113`

### From Tablet
1. Connect tablet to same network
2. Open browser
3. Go to: `http://172.16.12.113`

## ⚠️ Common Issues

### Issue: "Connection Refused"
**Solution**: 
- Verify Docker containers are running
- Check if IP address is correct
- Ensure ports are not blocked by firewall

### Issue: "Cannot reach server"
**Solution**:
- Verify devices are on the same network
- Check IP address with `ipconfig` (Windows) or `ifconfig` (Linux/Mac)
- Ping the IP from another device

### Issue: "MongoDB connection failed"
**Solution**:
- Wait for MongoDB to fully start (can take 30-60 seconds)
- Check logs: `docker-compose logs mongodb`

### Issue: "CORS Error"
**Solution**:
- Verify REACT_APP_API_URL is set to `http://172.16.12.113:5000/api`
- Check backend CORS configuration
- Restart containers after environment variable changes

## 🔄 Updating Configuration

If you need to change the IP address:

1. **Edit `docker-compose.yml`**:
   - Replace all instances of `172.16.12.113` with your IP

2. **Edit `nginx/nginx.conf`**:
   - Update `server_name` line

3. **Edit `nginx/default.conf`**:
   - Update `server_name` line

4. **Restart containers**:
   ```bash
   docker-compose down
   docker-compose up -d
   ```

## 📞 Testing the Setup

### 1. Test from host machine:
```bash
curl http://172.16.12.113:80
```

### 2. Test from another device on network:
Open browser and navigate to: `http://172.16.12.113`

### 3. Test API endpoint:
```bash
curl http://172.16.12.113:5000/api/health
```

### 4. Test MongoDB connection:
```bash
docker exec -it internship-connect-db mongosh -u admin -p password123
```

## ✅ Verification Checklist

- [ ] All Docker containers are running
- [ ] IP address 172.16.12.113 is correct
- [ ] Firewall allows ports 80, 443, 3000, 5000, 27017, 6379
- [ ] Can access from host machine browser
- [ ] Can access from another device on same network
- [ ] Frontend loads properly
- [ ] API endpoints respond correctly
- [ ] Database connection works
- [ ] Can login and use application

## 🎉 Success!

Once all services are running, you should be able to access the Internship Connect Rwanda platform from any device on the network at:

**http://172.16.12.113**

Happy testing! 🚀



