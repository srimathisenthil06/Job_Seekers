# Production Deployment Guide

Complete guide for deploying the ATS Backend to production.

## Pre-Deployment Checklist

- [ ] All tests passing
- [ ] Environment variables configured
- [ ] MongoDB Atlas setup
- [ ] Email service configured
- [ ] Security review completed
- [ ] CORS configured for production domain
- [ ] SSL/HTTPS enabled
- [ ] Logging configured
- [ ] Monitoring setup
- [ ] Backup strategy in place

## Environment Configuration

### Production .env
```env
# MongoDB Atlas Connection
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ats_production?retryWrites=true&w=majority

# Strong JWT Secret (generate with: openssl rand -base64 32)
JWT_SECRET=your_production_jwt_secret_min_32_chars_random_string

# Email Configuration
EMAIL_USER=noreply@yourcompany.com
EMAIL_PASS=your_production_email_password

# Server Configuration
PORT=5000
NODE_ENV=production

# CORS Origins (comma-separated)
CORS_ORIGIN=https://yourfrontend.com,https://www.yourfrontend.com
```

## MongoDB Atlas Setup

### 1. Create Cluster
1. Go to https://www.mongodb.com/cloud/atlas
2. Create account/login
3. Create new cluster (M0 free tier or paid)
4. Choose cloud provider and region
5. Wait for cluster creation

### 2. Configure Database Access
1. Database Access → Add New Database User
2. Choose authentication method (password)
3. Create username and strong password
4. Set user privileges: "Read and write to any database"

### 3. Configure Network Access
1. Network Access → Add IP Address
2. For development: Add current IP
3. For production: Add application server IP
4. Or use 0.0.0.0/0 (allow from anywhere - less secure)

### 4. Get Connection String
1. Clusters → Connect → Connect your application
2. Choose Node.js driver
3. Copy connection string
4. Replace `<password>` with your database password
5. Replace `<dbname>` with your database name

## Deployment Options

### Option 1: Heroku

#### Setup
```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create your-ats-backend

# Set environment variables
heroku config:set MONGO_URI="your_mongodb_uri"
heroku config:set JWT_SECRET="your_jwt_secret"
heroku config:set EMAIL_USER="your_email"
heroku config:set EMAIL_PASS="your_email_password"
heroku config:set NODE_ENV="production"

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

#### Procfile
Create `Procfile` in backend root:
```
web: node server.js
```

### Option 2: DigitalOcean App Platform

#### Setup
1. Push code to GitHub
2. Go to DigitalOcean → Apps → Create App
3. Connect GitHub repository
4. Select backend folder
5. Configure environment variables
6. Choose plan (Basic $5/month)
7. Deploy

#### App Spec (app.yaml)
```yaml
name: ats-backend
services:
- name: api
  github:
    repo: your-username/your-repo
    branch: main
    deploy_on_push: true
  source_dir: /backend
  run_command: node server.js
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: MONGO_URI
    value: ${MONGO_URI}
  - key: JWT_SECRET
    value: ${JWT_SECRET}
  - key: EMAIL_USER
    value: ${EMAIL_USER}
  - key: EMAIL_PASS
    value: ${EMAIL_PASS}
  - key: NODE_ENV
    value: production
```

### Option 3: AWS EC2

#### Setup
```bash
# 1. Launch EC2 instance (Ubuntu)
# 2. SSH into instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# 3. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 4. Install PM2
sudo npm install -g pm2

# 5. Clone repository
git clone your-repo-url
cd your-repo/backend

# 6. Install dependencies
npm install --production

# 7. Create .env file
nano .env
# Add production environment variables

# 8. Start with PM2
pm2 start server.js --name ats-backend
pm2 save
pm2 startup

# 9. Configure Nginx (optional)
sudo apt-get install nginx
sudo nano /etc/nginx/sites-available/default
```

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Option 4: Vercel (Serverless)

#### Setup
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Set environment variables
vercel env add MONGO_URI
vercel env add JWT_SECRET
vercel env add EMAIL_USER
vercel env add EMAIL_PASS
```

#### vercel.json
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

### Option 5: Railway

#### Setup
1. Go to https://railway.app
2. Sign up/login with GitHub
3. New Project → Deploy from GitHub repo
4. Select repository and backend folder
5. Add environment variables
6. Deploy

Very simple, automatic deployments on git push.

## Security Enhancements

### 1. Add Helmet.js
```bash
npm install helmet
```

```javascript
// server.js
const helmet = require('helmet');
app.use(helmet());
```

### 2. Add Rate Limiting
```bash
npm install express-rate-limit
```

```javascript
// server.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### 3. Add Express Mongo Sanitize
```bash
npm install express-mongo-sanitize
```

```javascript
// server.js
const mongoSanitize = require('express-mongo-sanitize');
app.use(mongoSanitize());
```

### 4. Configure CORS Properly
```javascript
// server.js
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || 'http://localhost:3000',
  credentials: true
};
app.use(cors(corsOptions));
```

## Logging

### Add Winston Logger
```bash
npm install winston
```

Create `utils/logger.js`:
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

module.exports = logger;
```

## Monitoring

### Option 1: PM2 Monitoring
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7

# View monitoring
pm2 monit
```

### Option 2: New Relic
1. Sign up at https://newrelic.com
2. Install agent: `npm install newrelic`
3. Add configuration
4. Monitor application performance

### Option 3: Sentry (Error Tracking)
```bash
npm install @sentry/node
```

```javascript
// server.js
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());
```

## Database Backups

### MongoDB Atlas Automated Backups
1. Atlas Dashboard → Backup
2. Enable Cloud Backup
3. Configure backup schedule
4. Set retention policy

### Manual Backup Script
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
DB_NAME="ats_production"

mongodump --uri="$MONGO_URI" --out="$BACKUP_DIR/backup_$DATE"

# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;
```

## SSL/HTTPS Setup

### Using Let's Encrypt (Free)
```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

## Health Checks

Add health check endpoint (already included):
```javascript
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ATS Backend API is running',
    timestamp: new Date().toISOString()
  });
});
```

## CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        cd backend
        npm ci
    
    - name: Run tests
      run: |
        cd backend
        npm test
    
    - name: Deploy to Heroku
      uses: akhileshns/heroku-deploy@v3.12.12
      with:
        heroku_api_key: ${{secrets.HEROKU_API_KEY}}
        heroku_app_name: "your-ats-backend"
        heroku_email: "your-email@example.com"
        appdir: "backend"
```

## Performance Optimization

### 1. Enable Compression
```bash
npm install compression
```

```javascript
const compression = require('compression');
app.use(compression());
```

### 2. Add Caching
```bash
npm install node-cache
```

### 3. Database Indexing
```javascript
// Add indexes to models
userSchema.index({ email: 1 });
jobSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index({ jobId: 1, applicantId: 1 });
```

## Post-Deployment

### 1. Verify Deployment
```bash
curl https://your-api-domain.com/api/health
```

### 2. Test Critical Flows
- User registration
- Login
- Job creation
- Application submission
- Status updates

### 3. Monitor Logs
```bash
# Heroku
heroku logs --tail

# PM2
pm2 logs

# DigitalOcean
doctl apps logs your-app-id
```

### 4. Set Up Alerts
- Server down alerts
- High error rate alerts
- Database connection issues
- High response time alerts

## Rollback Strategy

### Heroku
```bash
heroku releases
heroku rollback v123
```

### PM2
```bash
pm2 save
# If issues occur
pm2 resurrect
```

### Git
```bash
git revert HEAD
git push origin main
```

## Maintenance Mode

Create maintenance middleware:
```javascript
// middleware/maintenanceMiddleware.js
const maintenanceMode = (req, res, next) => {
  if (process.env.MAINTENANCE_MODE === 'true') {
    return res.status(503).json({
      success: false,
      message: 'System is under maintenance. Please try again later.'
    });
  }
  next();
};
```

## Support & Troubleshooting

### Common Production Issues

1. **High Memory Usage**
   - Check for memory leaks
   - Increase server resources
   - Optimize database queries

2. **Slow Response Times**
   - Add database indexes
   - Implement caching
   - Optimize queries

3. **Connection Timeouts**
   - Check MongoDB Atlas network access
   - Verify firewall rules
   - Increase connection pool size

4. **Email Delivery Issues**
   - Verify email credentials
   - Check spam folders
   - Use dedicated email service (SendGrid, Mailgun)

## Scaling Strategy

### Horizontal Scaling
- Add more server instances
- Use load balancer
- Implement session management

### Vertical Scaling
- Upgrade server resources
- Increase MongoDB tier
- Optimize code performance

## Cost Estimation

### Free Tier (Development)
- MongoDB Atlas: Free (M0)
- Heroku: Free dyno
- Total: $0/month

### Small Production
- MongoDB Atlas: $9/month (M10)
- DigitalOcean: $5/month
- Total: $14/month

### Medium Production
- MongoDB Atlas: $57/month (M30)
- DigitalOcean: $12/month
- Total: $69/month

## Conclusion

Your ATS backend is now production-ready! Follow this guide for a smooth deployment process.
