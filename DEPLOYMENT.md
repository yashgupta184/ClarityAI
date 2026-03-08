# ClarityAI Deployment Guide

This guide covers deploying ClarityAI to various platforms.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Configuration](#environment-configuration)
3. [Deployment Options](#deployment-options)
   - [Heroku](#heroku)
   - [Railway](#railway)
   - [Render](#render)
   - [Vercel](#vercel)
   - [DigitalOcean](#digitalocean)
   - [AWS EC2](#aws-ec2)
   - [Docker](#docker)
4. [Post-Deployment](#post-deployment)
5. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- Git repository with your code
- Node.js 18+ installed locally
- OpenAI API key (optional but recommended)
- Account on your chosen platform

---

## Environment Configuration

Before deploying, ensure you have these environment variables ready:

```env
NODE_ENV=production
PORT=3000
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini
MAX_CONTENT_LENGTH=50000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
SESSION_CLEANUP_INTERVAL_MS=3600000
SESSION_MAX_AGE_MS=86400000
```

---

## Deployment Options

### Heroku

**Best for**: Quick deployment with minimal configuration

#### Steps:

1. **Install Heroku CLI**
   ```bash
   # Windows (using Chocolatey)
   choco install heroku-cli
   
   # Or download from: https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   heroku create your-clarityai-app
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set OPENAI_API_KEY=sk-your-key-here
   heroku config:set OPENAI_MODEL=gpt-4o-mini
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

6. **Open Your App**
   ```bash
   heroku open
   ```

#### Heroku-Specific Files:

Create `Procfile` in your project root:
```
web: node server.js
```

---

### Railway

**Best for**: Modern deployment with automatic SSL

#### Steps:

1. **Visit** [railway.app](https://railway.app)

2. **Sign up/Login** with GitHub

3. **New Project** → **Deploy from GitHub repo**

4. **Select your repository**

5. **Add Environment Variables**:
   - Go to Variables tab
   - Add all required variables from `.env.example`

6. **Deploy** - Railway auto-deploys on push

7. **Get URL** from Deployments tab

#### Railway Configuration:

Railway auto-detects Node.js. No additional config needed!

---

### Render

**Best for**: Free tier with automatic SSL

#### Steps:

1. **Visit** [render.com](https://render.com)

2. **Sign up/Login**

3. **New** → **Web Service**

4. **Connect your GitHub repository**

5. **Configure**:
   - Name: `clarityai`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: `Free` or `Starter`

6. **Add Environment Variables**:
   - Click "Environment" tab
   - Add all variables from `.env.example`

7. **Create Web Service**

#### Render-Specific Notes:

- Free tier spins down after inactivity
- First request after spin-down takes ~30 seconds
- Upgrade to paid tier for always-on service

---

### Vercel

**Best for**: Serverless deployment (requires modifications)

⚠️ **Note**: Vercel is serverless, so in-memory sessions won't persist. Consider adding Redis for production.

#### Steps:

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login**
   ```bash
   vercel login
   ```

3. **Create `vercel.json`**:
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

4. **Deploy**
   ```bash
   vercel --prod
   ```

5. **Set Environment Variables**
   ```bash
   vercel env add OPENAI_API_KEY
   ```

#### Vercel Limitations:

- Sessions are per-instance (not shared)
- Consider using Redis for session storage
- 10-second execution timeout on free tier

---

### DigitalOcean

**Best for**: Full control with VPS

#### Steps:

1. **Create Droplet**
   - Go to [digitalocean.com](https://digitalocean.com)
   - Create → Droplets
   - Choose Ubuntu 22.04 LTS
   - Select plan ($6/month minimum)
   - Add SSH key

2. **SSH into Droplet**
   ```bash
   ssh root@your-droplet-ip
   ```

3. **Install Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Install Git**
   ```bash
   sudo apt-get install git
   ```

5. **Clone Repository**
   ```bash
   git clone https://github.com/yourusername/clarityai.git
   cd clarityai
   ```

6. **Install Dependencies**
   ```bash
   npm install
   ```

7. **Create Environment File**
   ```bash
   nano .env
   # Paste your environment variables
   # Press Ctrl+X, then Y, then Enter to save
   ```

8. **Install PM2 (Process Manager)**
   ```bash
   sudo npm install -g pm2
   ```

9. **Start Application**
   ```bash
   pm2 start server.js --name clarityai
   pm2 save
   pm2 startup
   ```

10. **Setup Nginx (Optional but recommended)**
    ```bash
    sudo apt-get install nginx
    sudo nano /etc/nginx/sites-available/clarityai
    ```
    
    Add this configuration:
    ```nginx
    server {
        listen 80;
        server_name your-domain.com;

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
    
    Enable site:
    ```bash
    sudo ln -s /etc/nginx/sites-available/clarityai /etc/nginx/sites-enabled/
    sudo nginx -t
    sudo systemctl restart nginx
    ```

11. **Setup SSL with Let's Encrypt**
    ```bash
    sudo apt-get install certbot python3-certbot-nginx
    sudo certbot --nginx -d your-domain.com
    ```

---

### AWS EC2

**Best for**: Enterprise deployment with AWS ecosystem

#### Steps:

1. **Launch EC2 Instance**
   - Go to AWS Console → EC2
   - Launch Instance
   - Choose Amazon Linux 2 or Ubuntu
   - Select t2.micro (free tier) or larger
   - Configure security group (allow ports 22, 80, 443)

2. **Connect to Instance**
   ```bash
   ssh -i your-key.pem ec2-user@your-instance-ip
   ```

3. **Install Node.js**
   ```bash
   # For Amazon Linux 2
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
   source ~/.bashrc
   nvm install 20
   
   # For Ubuntu
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Follow steps 5-11 from DigitalOcean guide above**

#### AWS-Specific Considerations:

- Use AWS Secrets Manager for API keys
- Consider using Elastic Beanstalk for easier deployment
- Use RDS for database if adding persistence
- Use ElastiCache Redis for session storage

---

### Docker

**Best for**: Containerized deployment anywhere

#### Create `Dockerfile`:

```dockerfile
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Expose port
EXPOSE 3000

# Set environment
ENV NODE_ENV=production

# Start application
CMD ["node", "server.js"]
```

#### Create `.dockerignore`:

```
node_modules
npm-debug.log
.env
.git
.gitignore
*.md
```

#### Build and Run:

```bash
# Build image
docker build -t clarityai .

# Run container
docker run -d \
  -p 3000:3000 \
  -e OPENAI_API_KEY=your-key \
  -e NODE_ENV=production \
  --name clarityai \
  clarityai

# View logs
docker logs clarityai

# Stop container
docker stop clarityai
```

#### Docker Compose:

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - OPENAI_MODEL=gpt-4o-mini
    restart: unless-stopped
    
  # Optional: Add Redis for session storage
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

---

## Post-Deployment

### 1. Verify Deployment

```bash
# Check health endpoint
curl https://your-app-url.com/api/health

# Expected response:
# {"status":"ok","timestamp":"...","uptime":123,"environment":"production","openai":true}
```

### 2. Test API

```bash
# Test explain endpoint
curl -X POST https://your-app-url.com/api/explain \
  -H "Content-Type: application/json" \
  -d '{"content":"function test() { return true; }","contentType":"code"}'
```

### 3. Monitor Application

- Check logs regularly
- Monitor memory usage
- Track API response times
- Set up alerts for errors

### 4. Setup Monitoring (Recommended)

**Options:**
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **New Relic** - Performance monitoring
- **Datadog** - Infrastructure monitoring

---

## Troubleshooting

### Application Won't Start

**Check:**
```bash
# View logs
heroku logs --tail  # Heroku
pm2 logs clarityai  # PM2
docker logs clarityai  # Docker

# Common issues:
# - Missing environment variables
# - Port already in use
# - Node.js version mismatch
```

### High Memory Usage

**Solutions:**
- Reduce `SESSION_MAX_AGE_MS`
- Reduce `SESSION_CLEANUP_INTERVAL_MS`
- Add Redis for session storage
- Increase server resources

### Rate Limit Issues

**Adjust in environment:**
```env
RATE_LIMIT_MAX_REQUESTS=1000
RATE_LIMIT_WINDOW_MS=900000
```

### OpenAI API Errors

**Check:**
- API key is valid
- Sufficient credits
- Rate limits not exceeded
- Network connectivity

**Fallback:**
- App automatically uses local explanations if OpenAI fails

### Session Loss

**Issue:** Sessions lost on restart

**Solutions:**
1. Add Redis for persistent sessions
2. Use sticky sessions with load balancer
3. Accept session loss (users can restart)

---

## Production Checklist

- [ ] Environment variables configured
- [ ] OpenAI API key set (if using)
- [ ] NODE_ENV=production
- [ ] SSL/HTTPS enabled
- [ ] Domain configured
- [ ] Monitoring setup
- [ ] Backup strategy defined
- [ ] Error tracking enabled
- [ ] Rate limits configured
- [ ] Security headers verified
- [ ] Health check working
- [ ] Logs accessible

---

## Scaling Considerations

### Horizontal Scaling

**Requirements:**
- Load balancer
- Redis for shared sessions
- Sticky sessions or session replication

### Vertical Scaling

**When to scale up:**
- CPU usage > 70%
- Memory usage > 80%
- Response times increasing

**Recommended specs:**
- Small: 1 CPU, 1GB RAM (100 users)
- Medium: 2 CPU, 2GB RAM (500 users)
- Large: 4 CPU, 4GB RAM (2000+ users)

---

## Cost Estimates

| Platform | Free Tier | Paid Tier | Best For |
|----------|-----------|-----------|----------|
| Heroku | 550 hours/month | $7/month | Quick start |
| Railway | $5 credit | $5/month | Modern apps |
| Render | 750 hours/month | $7/month | Free SSL |
| Vercel | Generous | $20/month | Serverless |
| DigitalOcean | $200 credit | $6/month | Full control |
| AWS EC2 | 750 hours/month | $10+/month | Enterprise |

---

## Support

For deployment issues:
1. Check logs first
2. Review this guide
3. Check platform-specific documentation
4. Open an issue on GitHub

---

**Ready to deploy?** Choose your platform and follow the steps above!
