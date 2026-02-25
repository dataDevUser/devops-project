# 🚀 Docker CI/CD Demo — Full-Stack Deployment

A production-ready full-stack application demonstrating Docker containerisation, Nginx reverse proxy, and an automated GitHub Actions CI/CD pipeline.

---

## 🏗️ Architecture Overview

```
                    ┌─────────────────────────────────────────────────┐
                    │              Docker Network: app-network          │
                    │                                                   │
  Browser  ────────▶│  Nginx (Port 80)  ────▶  Frontend (React)       │
                    │  Reverse Proxy    ├────▶  Backend  (Node.js)     │
                    │                                                   │
                    └─────────────────────────────────────────────────┘
```

| Service      | Technology         | Port (internal) | Purpose                          |
|--------------|--------------------|-----------------|----------------------------------|
| **nginx**    | Nginx 1.25 Alpine  | 80 (exposed)    | Reverse proxy, rate limiting     |
| **frontend** | React + Vite       | 80 (internal)   | SPA served by Nginx              |
| **backend**  | Node.js + Express  | 5000 (internal) | REST API                         |

---

## 📁 Project Structure

```
docker-cicd-demo/
├── .github/
│   └── workflows/
│       └── ci-cd.yml          # GitHub Actions pipeline
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile             # Multi-stage: build → nginx serve
│   ├── nginx.conf             # SPA routing config
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── server.js              # Express API
│   ├── server.test.js         # Jest tests
│   ├── Dockerfile             # Multi-stage: deps → test → production
│   └── package.json
├── nginx/
│   ├── nginx.conf             # Reverse proxy + rate limiting
│   └── Dockerfile
├── docker-compose.yml         # Production compose
├── docker-compose.dev.yml     # Development overrides
├── .env.example
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) ≥ 24.x
- [Docker Compose](https://docs.docker.com/compose/install/) ≥ 2.x
- [Git](https://git-scm.com/)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/docker-cicd-demo.git
cd docker-cicd-demo
```

### 2. Copy environment file

```bash
cp .env.example .env
```

### 3. Start the application

```bash
# Production mode (all 3 containers)
docker compose up -d --build

# Check status
docker compose ps
```

### 4. Open your browser

Navigate to **http://localhost** — you should see the application dashboard.

---

## 🛠️ Development Setup

For local development with hot-reload:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

This mounts your source directories into the containers and runs dev servers with live reload.

---

## 🐳 Docker Details

### Frontend — Multi-stage Build

```dockerfile
# Stage 1: Build React app with Node
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build          # → /app/dist

# Stage 2: Serve with Nginx (tiny final image)
FROM nginx:1.25-alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

**Benefits:** Final image only contains Nginx + static assets. No Node.js runtime in production. Image size: ~25MB vs ~400MB single-stage.

### Backend — Multi-stage Build

```dockerfile
# Stage 1: Production dependencies only
FROM node:20-alpine AS deps
RUN npm ci --only=production

# Stage 2: Run tests
FROM node:20-alpine AS builder
RUN npm ci && npm test

# Stage 3: Lean production image (non-root user)
FROM node:20-alpine AS production
COPY --from=deps /app/node_modules .
USER nodeuser   # ← Security: never run as root
```

### Building Images Manually

```bash
# Build individual services
docker build -t my-frontend ./frontend
docker build -t my-backend ./backend
docker build -t my-nginx ./nginx

# Tag and push to registry
docker tag my-backend ghcr.io/YOUR_USERNAME/docker-cicd-demo-backend:latest
docker push ghcr.io/YOUR_USERNAME/docker-cicd-demo-backend:latest
```

---

## 🔄 CI/CD Pipeline

The GitHub Actions pipeline at `.github/workflows/ci-cd.yml` has **4 stages**:

```
Push to main
     │
     ▼
┌─────────────┐
│  1. TEST    │  Run Jest tests (backend) + Vite build check (frontend)
└──────┬──────┘
       │ ✅ pass
       ▼
┌─────────────┐
│  2. BUILD   │  Build & push Docker images to ghcr.io (matrix: 3 services)
└──────┬──────┘     Uses layer caching for fast rebuilds
       │ ✅ pass
       ▼
┌─────────────┐
│  3. INTEG.  │  docker compose up → curl health checks → compose down
└──────┬──────┘
       │ ✅ pass
       ▼
┌─────────────┐
│  4. DEPLOY  │  SSH into server → git pull → docker compose pull & up
└─────────────┘
```

### Setting Up CI/CD

#### 1. Fork/clone this repository

#### 2. Add GitHub Secrets

Go to `Settings → Secrets and variables → Actions` and add:

| Secret | Description |
|--------|-------------|
| `DEPLOY_HOST` | Your server's IP address or hostname |
| `DEPLOY_USER` | SSH user (e.g. `ubuntu`) |
| `DEPLOY_SSH_KEY` | Private SSH key for deployment |

> **Note:** `GITHUB_TOKEN` is automatically provided by GitHub Actions for pushing to `ghcr.io`.

#### 3. Push to main to trigger the pipeline

```bash
git add .
git commit -m "feat: initial deployment"
git push origin main
```

#### 4. Monitor the pipeline

Go to your repo → **Actions** tab → watch each job run in real time.

---

## 🌐 Nginx Setup

The Nginx container acts as the single entry point and handles:

| Feature | Configuration |
|---------|---------------|
| **Reverse Proxy** | Routes `/api/*` → backend, `/` → frontend |
| **Rate Limiting** | 30 req/min per IP on API endpoints |
| **Security Headers** | X-Frame-Options, X-XSS-Protection, CSP |
| **Gzip Compression** | Enabled for JS, CSS, JSON, SVG |
| **Static Caching** | 1-year cache for immutable assets |
| **Health Check** | `GET /health` returns 200 (bypasses rate limiting) |

```nginx
# Rate limiting
limit_req_zone $binary_remote_addr zone=api:10m rate=30r/m;

# API proxy
location /api/ {
    limit_req zone=api burst=20 nodelay;
    proxy_pass http://backend;
    proxy_set_header X-Real-IP $remote_addr;
}

# Frontend SPA
location / {
    proxy_pass http://frontend;
}
```

---

## 📸 Screenshots

> **Note:** Replace these placeholders with actual screenshots after your first deployment.

### 1. CI/CD Pipeline — GitHub Actions

```
Screenshot: .github/workflows overview showing all 4 jobs passing
Each job shows: ✅ Test → ✅ Build & Push → ✅ Integration Test → ✅ Deploy
```

![CI/CD Pipeline](docs/screenshots/cicd-pipeline.png)

### 2. Docker Image Build & Push

```
Screenshot: GitHub Actions build job logs showing:
- docker/build-push-action building the image
- Pushing layers to ghcr.io
- Cache hits speeding up the build
```

![Docker Build](docs/screenshots/docker-build.png)

### 3. Application UI

```
Screenshot: Browser at http://localhost showing:
- Backend health: ok (green)
- Environment, Version, Uptime cards
- Random motivational message from API
```

![App UI](docs/screenshots/app-ui.png)

### 4. Docker Compose Running

```
Screenshot: Terminal output of `docker compose ps` showing:
- nginx_proxy     running   0.0.0.0:80->80/tcp
- react_frontend  running   (healthy)
- node_backend    running   (healthy)
```

![Docker Compose](docs/screenshots/docker-compose.png)

### 5. Container Registry (ghcr.io)

```
Screenshot: GitHub → Packages showing 3 published images:
- docker-cicd-demo-frontend:latest
- docker-cicd-demo-backend:latest
- docker-cicd-demo-nginx:latest
```

![Container Registry](docs/screenshots/registry.png)

---

## 🔧 Useful Commands

```bash
# View running containers
docker compose ps

# View logs (all services)
docker compose logs -f

# View logs (specific service)
docker compose logs -f backend

# Rebuild a single service
docker compose up -d --build backend

# Stop everything
docker compose down

# Stop and remove volumes
docker compose down -v

# Shell into a container
docker compose exec backend sh

# Check nginx config is valid
docker compose exec nginx nginx -t

# Pull latest images (after CI/CD push)
docker compose pull && docker compose up -d
```

---

## 🔒 Security Highlights

- **Non-root containers** — Backend runs as `nodeuser` (UID 1001)
- **Multi-stage builds** — No dev tools or secrets in production images
- **Security headers** — Set by Nginx on all responses
- **Rate limiting** — Prevents API abuse
- **Health checks** — Automatic container restart on failure
- **Minimal base images** — Alpine Linux (smaller attack surface)

---

## 🚢 Production Deployment

For a real production setup, add TLS with Let's Encrypt:

```nginx
server {
    listen 443 ssl http2;
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    # ... rest of config
}
```

Use [Certbot](https://certbot.eff.org/) or [nginx-proxy with acme-companion](https://github.com/nginx-proxy/acme-companion) for automatic certificate renewal.

---

## 📄 License

MIT — free to use, modify, and deploy.
