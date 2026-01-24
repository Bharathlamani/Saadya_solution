# Production Setup Guide - Saadya Solution

## 🚀 Production Architecture Overview

```
┌─────────────────┐
│   Frontend      │
│  (Vercel/AWS)   │
└────────┬────────┘
         │
    ┌────▼────┐
    │   CDN   │ (CloudFlare)
    └────┬────┘
         │
┌────────▼────────┐      ┌──────────────┐
│  Backend API    │◄────►│ Redis Cache  │
│ (Docker/Cloud)  │      └──────────────┘
└────────┬────────┘
         │
    ┌────▼───────────┐
    │ Managed MySQL  │
    │ (AWS RDS/etc)  │
    └────────────────┘
```

---

## **1. Backend Deployment Options**

### **Option A: AWS (Recommended for Scale)**
```
Services needed:
- RDS MySQL (Managed Database)
- ECS/Fargate (Container hosting)
- ALB (Load Balancer)
- CloudWatch (Monitoring)
- Secrets Manager (Credentials)
```

### **Option B: DigitalOcean (Simple & Affordable)**
```
Services needed:
- App Platform (Managed hosting)
- Managed Database
- Spaces (File storage)
```

### **Option C: Render (Easiest)**
```
Services needed:
- Web Service
- PostgreSQL/MySQL
- Environment secrets
```

### **Option D: Self-Hosted (Full Control)**
```
Services needed:
- Linux Server (Ubuntu 20.04+)
- Docker & Docker Compose
- Nginx (Reverse proxy)
- Let's Encrypt SSL
- Monitoring (Prometheus/Grafana)
```

---

## **2. Production Environment Variables**

Create `.env.production`:

```env
# FastAPI
ENVIRONMENT=production
DEBUG=false
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Database (Managed RDS/Cloud MySQL)
DATABASE_URL=mysql+aiomysql://user:password@prod-db-host:3306/glazing_hub_prod

# Security
JWT_SECRET=your-super-secret-key-generate-new-one-for-prod
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# API Keys (from Secrets Manager)
EMERGENT_LLM_KEY=sk-xxxxx
STRIPE_API_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@domain.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@yourdomain.com

# Logging
LOG_LEVEL=info
SENTRY_DSN=https://your-sentry-dsn

# Redis (optional - for caching/sessions)
REDIS_URL=redis://prod-redis-host:6379/0

# Storage (S3 for file uploads)
AWS_ACCESS_KEY_ID=xxxxx
AWS_SECRET_ACCESS_KEY=xxxxx
AWS_S3_BUCKET=glazing-hub-prod
AWS_REGION=us-east-1
```

---

## **3. Database Setup**

### **AWS RDS MySQL**
```bash
# Create RDS Instance
- Engine: MySQL 8.0
- Instance type: db.t3.micro (starter)
- Multi-AZ: Yes (for high availability)
- Storage: 100GB with auto-scaling
- Backup retention: 30 days
- Encryption: Enabled

# Security Group
- Inbound: Port 3306 only from ECS security group
- Outbound: All

# Connection string
DATABASE_URL=mysql+aiomysql://admin:strong_password@prod-db-instance.123456.us-east-1.rds.amazonaws.com:3306/glazing_hub
```

### **Database Migration**
```bash
# Run migrations on production
docker run -e DATABASE_URL=<prod_url> <image> python -c "from database import Base, engine; Base.metadata.create_all(engine)"

# Or create manually
mysql -h <host> -u admin -p
CREATE DATABASE glazing_hub;
```

---

## **4. Docker Production Build**

Create `Dockerfile` in backend:

```dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app
COPY . .

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD python -c "import requests; requests.get('http://localhost:8001/health')"

# Run with gunicorn (production WSGI server)
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:8001", "-k", "uvicorn.workers.UvicornWorker", "server:app"]
```

Add to `requirements.txt`:
```
gunicorn==21.2.0
uvicorn[standard]==0.27.0
```

Build & Push:
```bash
docker build -t glazing-hub-backend:1.0.0 .
docker tag glazing-hub-backend:1.0.0 your-registry/glazing-hub-backend:latest
docker push your-registry/glazing-hub-backend:latest
```

---

## **5. Frontend Deployment**

### **Option A: Vercel (Recommended)**
```bash
cd frontend
npm install -g vercel
vercel --prod

# Set environment variables in Vercel dashboard:
REACT_APP_BACKEND_URL=https://api.yourdomain.com
```

### **Option B: AWS S3 + CloudFront**
```bash
# Build frontend
npm run build

# Upload to S3
aws s3 sync build/ s3://glazing-hub-prod --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id <ID> --paths "/*"
```

### **Option C: Netlify**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=build
```

---

## **6. SSL/TLS Certificate**

### **AWS Certificate Manager (Free)**
```
1. Request certificate in AWS ACM
2. Verify domain ownership
3. Attach to ALB/CloudFront
4. Auto-renews
```

### **Let's Encrypt (Free - Self-hosted)**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com
# Renews automatically
```

---

## **7. Reverse Proxy (Nginx)**

Create `nginx.conf`:

```nginx
upstream backend {
    server backend:8001;
}

server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/ssl/certs/cert.pem;
    ssl_certificate_key /etc/ssl/private/key.pem;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req zone=api burst=20 nodelay;

    location / {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket support (if needed)
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## **8. Production docker-compose.yml**

```yaml
version: '3.8'

services:
  backend:
    image: your-registry/glazing-hub-backend:latest
    restart: always
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - ENVIRONMENT=production
      - JWT_SECRET=${JWT_SECRET}
      - EMERGENT_LLM_KEY=${EMERGENT_LLM_KEY}
      - STRIPE_API_KEY=${STRIPE_API_KEY}
    ports:
      - "8001:8001"
    depends_on:
      - redis
    networks:
      - production

  nginx:
    image: nginx:latest
    restart: always
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/ssl:ro
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    networks:
      - production

  redis:
    image: redis:latest
    restart: always
    volumes:
      - redis_data:/data
    networks:
      - production

networks:
  production:

volumes:
  redis_data:
```

---

## **9. Monitoring & Logging**

### **Sentry (Error Tracking)**
```python
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration

sentry_sdk.init(
    dsn=os.getenv("SENTRY_DSN"),
    integrations=[FastApiIntegration()],
    traces_sample_rate=0.1,
    environment="production"
)
```

### **CloudWatch (AWS)**
```python
import logging
import watchtower

logger = logging.getLogger(__name__)
handler = watchtower.CloudWatchLogHandler()
logger.addHandler(handler)
```

### **Datadog (Full Monitoring)**
- APM for performance tracking
- Infrastructure monitoring
- Custom dashboards

---

## **10. Database Backups**

```bash
# Automated daily backups
0 2 * * * /home/ubuntu/backup.sh

# backup.sh
#!/bin/bash
BACKUP_DIR="/backups/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u $DB_USER -p$DB_PASS -h $DB_HOST $DB_NAME > $BACKUP_DIR/backup_$DATE.sql
gzip $BACKUP_DIR/backup_$DATE.sql
aws s3 cp $BACKUP_DIR/backup_$DATE.sql.gz s3://glazing-hub-backups/
```

---

## **11. CI/CD Pipeline**

### **GitHub Actions Example**

`.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v2
      
      - name: Build Docker image
        run: docker build -t glazing-hub-backend:${{ github.sha }} .
      
      - name: Push to registry
        run: |
          docker tag glazing-hub-backend:${{ github.sha }} ${{ secrets.REGISTRY }}/glazing-hub:latest
          docker push ${{ secrets.REGISTRY }}/glazing-hub:latest
      
      - name: Deploy to AWS ECS
        run: |
          aws ecs update-service --cluster production --service backend --force-new-deployment
```

---

## **12. Estimated Monthly Costs (AWS)**

```
RDS MySQL (db.t3.micro):     ~$30
ECS Fargate (0.25 vCPU):     ~$15
ALB:                          ~$20
Data transfer:                ~$5
CloudFront CDN:               ~$10
Route 53:                     ~$1
Backup storage:               ~$5
─────────────────────────────
TOTAL:                       ~$85/month
```

---

## **13. Security Checklist**

- [ ] All secrets in AWS Secrets Manager
- [ ] SSL/TLS enabled
- [ ] Database backups automated
- [ ] Firewall rules configured
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] JWT tokens validated
- [ ] Password hashing with bcrypt
- [ ] SQL injection prevention (SQLAlchemy ORM)
- [ ] Input validation on all endpoints
- [ ] HTTPS redirects
- [ ] Security headers (HSTS, CSP, X-Frame-Options)
- [ ] API authentication on admin endpoints
- [ ] Logging & monitoring enabled
- [ ] Regular security audits

---

## **Quick Production Launch Command**

```bash
# Prepare production environment
export ENVIRONMENT=production
export DATABASE_URL=<your-managed-db-url>
export JWT_SECRET=<generate-new-secret>

# Deploy backend
docker-compose -f docker-compose.prod.yml up -d

# Deploy frontend
cd frontend && npm run build && vercel --prod
```

**Which hosting platform do you prefer?** (AWS, DigitalOcean, Heroku, etc.)
