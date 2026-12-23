# Guide de Déploiement en Production — Proflink

Ce guide décrit le déploiement recommandé de **Proflink** :
- **Frontend Next.js** sur **Vercel**
- **Backend Django + PostgreSQL** sur **Render**, **Railway** ou un **VPS Docker**

---

## 1. Déployer le Backend Django + PostgreSQL (Render ou Railway)

1. Créez une base **PostgreSQL 16** managée (Render Postgres, Railway Postgres ou Neon) et copiez son `DATABASE_URL`.
2. Créez un service Web pointant vers le dossier `backend/` (utilisant `backend/Dockerfile` ou la commande Gunicorn).
3. Renseignez les variables d'environnement (modèle dans `backend/.env.example`) :
   - `DJANGO_DEBUG=False`
   - `DJANGO_SECRET_KEY=<clé aléatoire 50+ caractères>`
   - `DJANGO_ALLOWED_HOSTS=api.votredomaine.com`
   - `DATABASE_URL=postgres://...`
   - `CORS_ALLOWED_ORIGINS=https://votredomaine.com,https://www.votredomaine.com`
   - `CSRF_TRUSTED_ORIGINS=https://votredomaine.com,https://api.votredomaine.com`
   - `FRONTEND_URL=https://votredomaine.com`
   - `PAYMENT_SANDBOX_MODE=False`
   - `STRIPE_SECRET_KEY=sk_live_...` et `STRIPE_WEBHOOK_SECRET=whsec_...`
   - `PAYPAL_CLIENT_ID=...`, `PAYPAL_CLIENT_SECRET=...`, `PAYPAL_WEBHOOK_ID=...`
   - `EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend`, `EMAIL_HOST=smtp.resend.com`, `EMAIL_PORT=587`, `EMAIL_USE_TLS=True`, `EMAIL_HOST_USER=resend`, `EMAIL_HOST_PASSWORD=re_...`, `DEFAULT_FROM_EMAIL=Proflink <no-reply@votredomaine.com>`
4. Configurez les Webhooks de paiement :
   - **Stripe** → `https://api.votredomaine.com/api/checkout/webhook/stripe/` (événement `checkout.session.completed`)
   - **PayPal** → `https://api.votredomaine.com/api/checkout/webhook/paypal/` (événements `CHECKOUT.ORDER.APPROVED`, `PAYMENT.CAPTURE.COMPLETED`)
5. Initialisez votre superutilisateur admin :
   ```bash
   python manage.py createsuperuser
   ```

---

## 2. Déployer le Frontend Next.js (Vercel)

1. Importez votre dépôt GitHub (`NeuralCoder-AI/proflink`) dans Vercel.
2. Ajoutez la variable d'environnement :
   - `NEXT_PUBLIC_API_URL=https://api.votredomaine.com/api`
3. Déployez : Next.js est auto-détecté et connecté à votre API Django en HTTPS.

---

## 3. Alternative Tout-en-un : VPS avec Docker Compose

```bash
cp backend/.env.example backend/.env
# Éditez backend/.env avec vos vraies clés et mots de passe
docker compose up -d --build
```
Placez un reverse proxy HTTPS (Caddy ou Nginx + Certbot) devant les ports `3000` et `8000`.
