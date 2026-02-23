# SaaS POS Go-Live Checklist 🚀

## 1. DigitalOcean / Server Setup
- [ ] Create a Droplet (Ubuntu 22.04 LTS, 4GB RAM / 2 vCPUs recommended).
- [ ] Install Docker and Docker Compose.
- [ ] Set up a firewall allowing 80, 443, and 22.
- [ ] Point your domain (e.g., app.pos-saas.com) to the Droplet IP.

## 2. Infrastructure Configuration
- [ ] Copy `docker-compose.yml`, `Dockerfile`, and `nginx.conf` to the server.
- [ ] Create `.env.production` on the server with real credentials.
- [ ] Run `docker-compose up -d --build`.
- [ ] Generate SSL certificates: `certbot --nginx -d yourdomain.com`.

## 3. Stripe Production Setup
- [ ] Switch Stripe account to **Live Mode**.
- [ ] Copy **Live Secret Key** and **Live Public Key** to `.env.production`.
- [ ] Create Live Plans/Prices in Stripe dashboard.
- [ ] Register Webhook Endpoint: `https://yourdomain.com/api/webhooks/stripe`.
- [ ] Add the **Webhook Signing Secret** to `.env.production`.

## 4. Electron App Distribution
- [ ] Configure Code Signing (Windows PFX / Apple Certificate).
- [ ] Run `npm run build:all` in the `desktop` folder.
- [ ] Upload artifacts to your update server or S3 bucket.
- [ ] Verify the `app-update.yml` points to the correct publish location.

## 5. Final Verification
- [ ] Run `php artisan migrate --force` inside the app container.
- [ ] Create first Super Admin: `php artisan app:create-super-admin`.
- [ ] Perform a test transaction with a real card (SCA verification).
- [ ] Verify daily backup cron is running.

---

# System Architecture Diagram (SaaS POS)

```text
       [ ELECTRON DESKTOP TERMINAL ] <------> [ THERMAL PRINTER / DRAWER ]
                   |
           (Offline SQLite Mirror)
                   |
           [ SYNC SERVICE (REST API) ]
                   |
                   v
       +---------------------------+
       |       PRODUCTION VPC      |
       |  (DigitalOcean / AWS)     |
       +---------------------------+
                   |
       +-----------v-----------+         +-------------------------+
       |   NGINX REVERSE PROXY | <-----> |   STRIPE PAYMENT API    |
       |     (SSL / HTTPS)     |         +-------------------------+
       +-----------+-----------+
                   |
       +-----------v-----------+         +-------------------------+
       |   LARAVEL PHP-FPM     | <-----> |     SENTRY.IO (LOGS)    |
       | (SaaS Business Logic) |         +-------------------------+
       +-----+-----+-----+-----+
             |     |     |
      +------v-----+-----v------+
      |  MYSQL 8  |  REDIS 6    |
      | (Tenants) | (Queues)    |
      +-----------+-------------+
             |
      +------v------+
      |  S3 BACKUP  |
      | (Daily DB)  |
      +-------------+
```
