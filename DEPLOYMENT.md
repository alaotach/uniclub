# UniClub System - Complete Deployment Guide

This guide covers deploying the complete UniClub ecosystem: Backend API, Admin Web Portal, and Android App.

## System Architecture

```
┌─────────────────┐
│  Android App    │ ←──── Mobile Users
└────────┬────────┘
         │
         │ HTTPS
         ↓
┌─────────────────┐
│  Backend API    │ ←──── Admin Portal (Web)
│  (Node.js)      │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  PostgreSQL     │
│  (Supabase)     │
└─────────────────┘
```

## Prerequisites

- Server with Ubuntu 20.04+ (minimum 2GB RAM, 2 vCPUs)
- Domain name (e.g., `youruniversity.edu`)
- SSL certificate (Let's Encrypt recommended)
- Node.js 18+
- PostgreSQL 14+ (or Supabase account)
- Nginx
- PM2 (for process management)

---

## Part 1: Database Setup (Supabase)

### Option A: Supabase Cloud (Recommended)

1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Go to SQL Editor and run `/backend/database/schema.sql`
4. Note down:
   - Project URL: `https://xxx.supabase.co`
   - API Key (anon/public)
   - Service Role Key (for backend)

### Option B: Self-Hosted PostgreSQL

1. Install PostgreSQL:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

2. Create database and user:
```bash
sudo -u postgres psql
CREATE DATABASE uniclub;
CREATE USER uniclub_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE uniclub TO uniclub_user;
\q
```

3. Run schema:
```bash
psql -U uniclub_user -d uniclub -f backend/database/schema.sql
```

---

## Part 2: Backend API Deployment

### 1. Setup Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install Nginx
sudo apt install nginx -y
```

### 2. Deploy Backend Code

```bash
# Create application directory
sudo mkdir -p /var/www/uniclub-backend
sudo chown -R $USER:$USER /var/www/uniclub-backend

# Copy backend files
cd /var/www/uniclub-backend
# Upload your backend folder here (via git, scp, etc.)

# Install dependencies
cd backend
npm ci --only=production
```

### 3. Configure Environment

Create `/var/www/uniclub-backend/backend/.env`:
```env
# Server
NODE_ENV=production
PORT=3000
API_VERSION=v1

# Database (Supabase)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=your_service_role_key

# JWT
JWT_SECRET=your_very_long_random_secret_here_min_32_chars
JWT_EXPIRES_IN=7d

# Email (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-university@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM="UniClub <your-university@gmail.com>"

# Frontend URLs (for CORS)
FRONTEND_URL=https://youruniversity.edu
ADMIN_URL=https://admin.youruniversity.edu

# College Email Domain
COLLEGE_EMAIL_DOMAIN=youruniversity.edu
```

### 4. Start Backend with PM2

```bash
cd /var/www/uniclub-backend/backend

# Start application
pm2 start src/server.js --name uniclub-api

# Save PM2 configuration
pm2 save

# Enable PM2 on system startup
pm2 startup
# Run the command PM2 outputs

# Monitor logs
pm2 logs uniclub-api
```

### 5. Configure Nginx for Backend

Create `/etc/nginx/sites-available/uniclub-api`:
```nginx
server {
    listen 80;
    server_name api.youruniversity.edu;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req zone=api_limit burst=20 nodelay;
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/uniclub-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 6. SSL Certificate (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d api.youruniversity.edu
```

---

## Part 3: Admin Portal Deployment

### 1. Build Admin Portal

```bash
cd /var/www/uniclub-backend/admin-portal

# Install dependencies
npm ci

# Build for production
npm run build
```

### 2. Configure Nginx for Admin Portal

Create `/etc/nginx/sites-available/uniclub-admin`:
```nginx
server {
    listen 80;
    server_name admin.youruniversity.edu;

    root /var/www/uniclub-backend/admin-portal/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Proxy API requests to backend
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/uniclub-admin /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3. SSL for Admin Portal

```bash
sudo certbot --nginx -d admin.youruniversity.edu
```

---

## Part 4: Android App Deployment

### 1. Configure Build

Update `app/build.gradle.kts`:
```kotlin
android {
    defaultConfig {
        applicationId "edu.youruniversity.uniclub"
        // ... other configs
        
        buildConfigField("String", "DEFAULT_BACKEND_URL", "\"https://api.youruniversity.edu\"")
    }

    signingConfigs {
        create("release") {
            storeFile = file("../keystore/release.keystore")
            storePassword = System.getenv("KEYSTORE_PASSWORD")
            keyAlias = "uniclub-key"
            keyPassword = System.getenv("KEY_PASSWORD")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("release")
        }
    }
}
```

### 2. Generate Signing Key

```bash
keytool -genkey -v -keystore release.keystore \
  -alias uniclub-key \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

### 3. Build Release APK/AAB

```bash
# APK (for direct distribution)
./gradlew assembleRelease

# AAB (for Google Play Store)
./gradlew bundleRelease
```

Output: `app/build/outputs/apk/release/app-release.apk`

### 4. Distribution Options

**Option A: Direct Download (Self-Hosted)**

Upload APK to your server:
```bash
sudo mkdir -p /var/www/html/downloads
sudo cp app-release.apk /var/www/html/downloads/UniClub.apk
```

Access at: `https://youruniversity.edu/downloads/UniClub.apk`

**Option B: Google Play Store**

1. Create Google Play Developer account
2. Upload AAB file
3. Complete store listing
4. Submit for review

**Option C: Internal Distribution (Recommended for Universities)**

Use Firebase App Distribution:
1. Create Firebase project
2. Install Firebase CLI: `npm install -g firebase-tools`
3. Deploy:
```bash
firebase appdistribution:distribute app-release.apk \
  --app YOUR_FIREBASE_APP_ID \
  --groups students,faculty
```

---

## Part 5: Initial Configuration

### 1. Create Admin User

```sql
-- Connect to database
psql -U uniclub_user -d uniclub

-- Create admin user
INSERT INTO users (email, password_hash, full_name, is_admin, is_verified)
VALUES (
  'admin@youruniversity.edu',
  '$2b$10$...',  -- Use bcrypt to hash password
  'System Administrator',
  true,
  true
);
```

Or use the API:
```bash
curl -X POST https://api.youruniversity.edu/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@youruniversity.edu",
    "password": "SecurePassword123!",
    "full_name": "System Administrator",
    "roll_number": "ADMIN001",
    "batch_year": 2024,
    "department": "Administration",
    "phone": "+91XXXXXXXXXX"
  }'

# Then manually set is_admin=true in database
```

### 2. Email Configuration

For Gmail:
1. Enable 2FA on Google Account
2. Generate App Password: Google Account → Security → App Passwords
3. Use App Password in `.env` as `EMAIL_PASSWORD`

For custom SMTP (recommended for universities):
```env
EMAIL_HOST=mail.youruniversity.edu
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=noreply@youruniversity.edu
EMAIL_PASSWORD=your_password
```

### 3. Test System

**Backend Health Check:**
```bash
curl https://api.youruniversity.edu/health
# Should return: {"status":"ok"}
```

**Admin Portal:**
1. Visit `https://admin.youruniversity.edu`
2. Set backend URL: `https://api.youruniversity.edu`
3. Login with admin credentials

**Android App:**
1. Install APK on device
2. Set backend URL: `https://api.youruniversity.edu`
3. Register with university email

---

## Part 6: Monitoring & Maintenance

### Setup Monitoring

**PM2 Monitoring:**
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

**Nginx Logs:**
```bash
# Access logs
tail -f /var/log/nginx/access.log

# Error logs
tail -f /var/log/nginx/error.log
```

**Database Monitoring:**
```sql
-- Check database size
SELECT pg_size_pretty(pg_database_size('uniclub'));

-- Check active connections
SELECT count(*) FROM pg_stat_activity;

-- Check slow queries
SELECT query, calls, total_time, mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### Backup Strategy

**Database Backups:**
```bash
# Create backup script
cat > /opt/uniclub-backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/uniclub"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR

# Backup database
pg_dump -U uniclub_user uniclub | gzip > $BACKUP_DIR/uniclub_$DATE.sql.gz

# Keep only last 30 days
find $BACKUP_DIR -name "uniclub_*.sql.gz" -mtime +30 -delete
EOF

chmod +x /opt/uniclub-backup.sh

# Schedule daily backups
crontab -e
# Add: 0 2 * * * /opt/uniclub-backup.sh
```

### Update Procedures

**Backend Update:**
```bash
cd /var/www/uniclub-backend/backend
git pull origin main  # or copy new files
npm ci --only=production
pm2 restart uniclub-api
```

**Admin Portal Update:**
```bash
cd /var/www/uniclub-backend/admin-portal
git pull origin main
npm ci
npm run build
sudo systemctl reload nginx
```

**Android App Update:**
Build new APK and distribute via chosen method.

---

## Security Checklist

- [ ] SSL certificates installed for all domains
- [ ] Firewall configured (allow only 80, 443, 22)
- [ ] SSH key-based authentication enabled
- [ ] Database accessible only from localhost
- [ ] Strong JWT secret (32+ characters)
- [ ] Email credentials secured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Regular backups scheduled
- [ ] Monitoring alerts configured
- [ ] PM2 auto-restart enabled
- [ ] Nginx security headers added

**Add Security Headers to Nginx:**
```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

---

## Troubleshooting

### Backend Not Starting
```bash
pm2 logs uniclub-api
# Check for errors in environment variables
cat /var/www/uniclub-backend/backend/.env
```

### Database Connection Issues
```bash
# Test PostgreSQL connection
psql -U uniclub_user -d uniclub -h localhost
# Check Supabase URL and key if using Supabase
```

### CORS Errors
Update backend `.env`:
```env
FRONTEND_URL=https://youruniversity.edu
ADMIN_URL=https://admin.youruniversity.edu
```

Restart backend:
```bash
pm2 restart uniclub-api
```

### Email Not Sending
```bash
# Test SMTP connection
telnet mail.youruniversity.edu 587
# Check email credentials in .env
```

---

## Performance Optimization

### Database Indexing
Already included in schema.sql, verify:
```sql
\d users
\d clubs
\d events
```

### Nginx Caching
Add to backend location block:
```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=api_cache:10m max_size=1g inactive=60m;
proxy_cache api_cache;
proxy_cache_valid 200 5m;
```

### PM2 Cluster Mode
```bash
pm2 delete uniclub-api
pm2 start src/server.js --name uniclub-api -i max
```

---

## Support & Maintenance

For issues:
1. Check logs: `pm2 logs uniclub-api`
2. Check Nginx: `sudo nginx -t && tail -f /var/log/nginx/error.log`
3. Check database connectivity
4. Verify environment variables

Regular maintenance:
- Weekly: Review logs and error patterns
- Monthly: Check disk space and database size
- Quarterly: Update dependencies and security patches
- Yearly: Review and renew SSL certificates

---

## Cost Estimate (Self-Hosted)

- Server (2GB RAM, 2 vCPU): $10-20/month
- Domain name: $10-15/year
- SSL (Let's Encrypt): Free
- Supabase Free Tier: Free (or $25/month for Pro)
- Total: ~$15-30/month

**Alternative: University Infrastructure**
- Use university's existing servers: Free
- Use university's database: Free
- Use university domain: Free
- Total: Free (IT support required)
