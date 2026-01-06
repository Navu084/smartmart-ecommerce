# SmartMart - Production Deployment Guide

## 🚀 Pre-Deployment Checklist

### Security
- [ ] Change all default passwords and secrets
- [ ] Use strong JWT_SECRET (minimum 32 characters)
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure CORS for production domain only
- [ ] Set up rate limiting appropriately
- [ ] Enable MongoDB authentication
- [ ] Use environment-specific Stripe keys
- [ ] Set up firewall rules
- [ ] Enable security headers (Helmet.js)
- [ ] Implement CSRF protection
- [ ] Set secure cookie flags

### Database
- [ ] Use MongoDB Atlas or managed database
- [ ] Set up database backups
- [ ] Configure replica sets for high availability
- [ ] Create database indexes
- [ ] Set up monitoring and alerts
- [ ] Plan for database scaling

### Application
- [ ] Set NODE_ENV=production
- [ ] Minify and bundle frontend code
- [ ] Optimize images and assets
- [ ] Enable gzip compression
- [ ] Set up CDN for static assets
- [ ] Configure logging (Winston)
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Implement health check endpoints
- [ ] Configure process manager (PM2)

### Email
- [ ] Set up production email service (SendGrid, AWS SES)
- [ ] Configure email templates
- [ ] Test email delivery
- [ ] Set up email monitoring

### Payment
- [ ] Switch to Stripe production keys
- [ ] Configure webhook endpoints
- [ ] Test payment flow end-to-end
- [ ] Set up payment monitoring
- [ ] Configure refund policies

### Monitoring
- [ ] Set up application monitoring (New Relic, Datadog)
- [ ] Configure log aggregation (ELK, Splunk)
- [ ] Set up uptime monitoring
- [ ] Configure performance monitoring
- [ ] Set up error alerting

## 🌐 Deployment Options

### Option 1: Traditional VPS (DigitalOcean, Linode, AWS EC2)

#### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2
```

#### 2. Deploy Application

```bash
# Clone repository
git clone <your-repo-url>
cd SmartMart

# Backend setup
cd backend
npm install --production
cp .env.example .env
# Edit .env with production values
nano .env

# Start backend with PM2
pm2 start server.js --name smartmart-backend
pm2 save
pm2 startup

# Frontend setup
cd ../frontend
npm install
npm run build

# Start frontend with PM2
pm2 start npm --name smartmart-frontend -- start
pm2 save
```

#### 3. Configure Nginx

```nginx
# /etc/nginx/sites-available/smartmart

# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/smartmart /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 4. SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Option 2: Docker Deployment

#### 1. Production Docker Compose

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:latest
    restart: always
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_USER}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}
    volumes:
      - mongodb_data:/data/db
    networks:
      - app-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    restart: always
    environment:
      NODE_ENV: production
      MONGODB_URI: mongodb://${MONGO_USER}:${MONGO_PASSWORD}@mongodb:27017/smartmart?authSource=admin
      JWT_SECRET: ${JWT_SECRET}
      STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY}
    depends_on:
      - mongodb
    networks:
      - app-network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    restart: always
    environment:
      NEXT_PUBLIC_API_URL: https://api.yourdomain.com/api
    depends_on:
      - backend
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
      - ./nginx/ssl:/etc/nginx/ssl
    depends_on:
      - backend
      - frontend
    networks:
      - app-network

networks:
  app-network:
    driver: bridge

volumes:
  mongodb_data:
```

#### 2. Deploy with Docker

```bash
# Build and start
docker-compose -f docker-compose.prod.yml up -d --build

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Scale backend
docker-compose -f docker-compose.prod.yml up -d --scale backend=3
```

### Option 3: Cloud Platform (Heroku, Vercel, Railway)

#### Heroku Deployment

```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login
heroku login

# Create app
heroku create smartmart-api

# Add MongoDB
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-secret
heroku config:set STRIPE_SECRET_KEY=your-key

# Deploy
git push heroku main

# Scale
heroku ps:scale web=2
```

#### Vercel Deployment (Frontend)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd frontend
vercel

# Set environment variables in Vercel dashboard
# NEXT_PUBLIC_API_URL
# NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
```

## 📊 Monitoring Setup

### PM2 Monitoring

```bash
# Install PM2 Plus
pm2 install pm2-server-monit

# Link to PM2 Plus
pm2 link <secret> <public>

# Monitor
pm2 monit
```

### Application Monitoring

```javascript
// backend/server.js - Add monitoring

const newrelic = require('newrelic');
const Sentry = require('@sentry/node');

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});

// Error tracking
app.use(Sentry.Handlers.errorHandler());
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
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

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/smartmart
            git pull origin main
            cd backend
            npm install --production
            pm2 restart smartmart-backend
            cd ../frontend
            npm install
            npm run build
            pm2 restart smartmart-frontend
```

## 🔐 Environment Variables (Production)

```env
# Server
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/smartmart

# JWT
JWT_SECRET=your-super-secure-secret-min-32-chars-production
JWT_EXPIRE=7d

# Stripe
STRIPE_SECRET_KEY=sk_live_your_production_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_production_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Email
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=your_sendgrid_api_key
EMAIL_FROM=noreply@yourdomain.com

# Frontend
FRONTEND_URL=https://yourdomain.com

# Monitoring
SENTRY_DSN=your_sentry_dsn
NEW_RELIC_LICENSE_KEY=your_newrelic_key
```

## 🧪 Post-Deployment Testing

```bash
# Health check
curl https://api.yourdomain.com/health

# Test authentication
curl -X POST https://api.yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Load testing with Apache Bench
ab -n 1000 -c 10 https://yourdomain.com/

# Security scan
npm audit
```

## 📈 Scaling Strategies

### Horizontal Scaling
- Use load balancer (Nginx, AWS ELB)
- Deploy multiple backend instances
- Use PM2 cluster mode
- Implement session management (Redis)

### Vertical Scaling
- Upgrade server resources
- Optimize database queries
- Implement caching (Redis)
- Use CDN for static assets

### Database Scaling
- MongoDB sharding
- Read replicas
- Database indexing
- Query optimization

## 🔄 Backup Strategy

```bash
# MongoDB backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/mongodb"

mongodump --uri="mongodb://user:pass@host:27017/smartmart" \
  --out="$BACKUP_DIR/backup_$DATE"

# Keep only last 7 days
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} \;

# Upload to S3
aws s3 sync $BACKUP_DIR s3://your-bucket/mongodb-backups/
```

## 📞 Support & Maintenance

### Regular Tasks
- [ ] Monitor error logs daily
- [ ] Review performance metrics weekly
- [ ] Update dependencies monthly
- [ ] Security audits quarterly
- [ ] Database optimization quarterly
- [ ] Backup verification monthly

### Emergency Contacts
- DevOps Team: devops@yourdomain.com
- Database Admin: dba@yourdomain.com
- Security Team: security@yourdomain.com

---

**Deployment Date**: _____________
**Deployed By**: _____________
**Version**: _____________
