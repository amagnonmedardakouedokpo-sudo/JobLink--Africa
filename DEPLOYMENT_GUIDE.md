# 🚀 JobLink Africa - Guide de Déploiement

Tout ce dont tu as besoin pour déployer JobLink Africa en production.

---

## 📋 Fichiers Livrés

```
📦 JobLink Africa v1
├── 📄 joblink-africa-v1.jsx ........... Application React complète
├── 📄 README.md ....................... Documentation générale
├── 📄 TECHNICAL_GUIDE.md .............. Guide technique backend
├── 📄 backend-starter.js .............. Code de démarrage Node.js
├── 📄 DEPLOYMENT_GUIDE.md ............. Ce fichier
└── 📄 package.json (à créer) .......... Dépendances Node.js
```

---

## 🎯 Étapes de Déploiement

### Étape 1: Frontend (React)

#### Option A - Vercel (Recommandé, gratuit)

```bash
# 1. Installer Vercel CLI
npm install -g vercel

# 2. Créer un repo GitHub avec le fichier joblink-africa-v1.jsx
git init
git add joblink-africa-v1.jsx
git commit -m "Initial commit"
git push origin main

# 3. Déployer avec Vercel
vercel

# Répondre aux questions:
# - Project name: joblink-africa
# - Framework: Create React App
# - Build: npm run build
# - Output: build

# 4. Récupérer l'URL: https://joblink-africa.vercel.app
```

#### Option B - Netlify

```bash
# 1. Connecter GitHub à Netlify
# Site -> New site from Git

# 2. Configurations
# - Build command: npm run build
# - Publish directory: build
# - Environment: NODE_ENV=production

# 3. Deploy
```

#### Option C - Docker + Railway

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# Déployer
railway up

# Récupérer l'URL publique
railway status
```

---

### Étape 2: Backend (Node.js)

#### Configuration Locale

```bash
# 1. Créer le dossier backend
mkdir joblink-backend
cd joblink-backend

# 2. Initialiser Node.js
npm init -y

# 3. Installer les dépendances
npm install express cors dotenv bcrypt jsonwebtoken pg

# 4. Installer les dépendances de développement
npm install -D nodemon

# 5. Copier backend-starter.js
cp backend-starter.js server.js

# 6. Créer .env
cat > .env << EOF
DATABASE_URL=postgresql://user:password@localhost:5432/joblink
JWT_SECRET=super-secret-key-change-this
PORT=3000
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
EOF

# 7. Ajouter script dans package.json
# "start": "node server.js"
# "dev": "nodemon server.js"

# 8. Lancer le serveur
npm run dev
```

#### Base de Données PostgreSQL

```bash
# Installation (macOS)
brew install postgresql@15

# Installation (Ubuntu)
sudo apt-get install postgresql postgresql-contrib

# Démarrer le serveur
brew services start postgresql@15  # macOS
sudo service postgresql start       # Ubuntu

# Créer une base de données
createdb joblink_africa

# Connecter à la base
psql joblink_africa

# Créer les tables (dans psql)
\i database-schema.sql
```

#### Déploiement Backend - Railway

```bash
# 1. Installer Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. Initialiser le projet
railway init

# 4. Ajouter PostgreSQL
railway add
# Choisir: postgres

# 5. Déployer
railway up

# 6. Récupérer les variables
railway variables

# 7. URL du backend
railway status
```

#### Déploiement Backend - Heroku

```bash
# 1. Installer Heroku CLI
npm install -g heroku

# 2. Login
heroku login

# 3. Créer l'app
heroku create joblink-africa-api

# 4. Ajouter PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# 5. Définir les variables
heroku config:set JWT_SECRET=your-secret-key
heroku config:set NODE_ENV=production

# 6. Déployer
git push heroku main

# 7. Logs
heroku logs --tail
```

---

### Étape 3: Base de Données (PostgreSQL)

#### Schéma Complet

Créer un fichier `database-schema.sql`:

```sql
-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  country VARCHAR(100),
  account_type VARCHAR(50) NOT NULL CHECK (account_type IN ('job_seeker', 'employer')),
  language VARCHAR(5) DEFAULT 'fr',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false
);

CREATE INDEX idx_email ON users(email);
CREATE INDEX idx_account_type ON users(account_type);
CREATE INDEX idx_created_at ON users(created_at DESC);

-- Employer Profile Table
CREATE TABLE IF NOT EXISTS employer_profile (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(255),
  company_description TEXT,
  company_size VARCHAR(50),
  farm_type VARCHAR(50),
  location VARCHAR(100),
  logo_url VARCHAR(255),
  website VARCHAR(255),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employer_user ON employer_profile(user_id);

-- Job Seeker Profile Table
CREATE TABLE IF NOT EXISTS job_seekers_profile (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  bio TEXT,
  years_experience INT,
  specializations TEXT[], -- Array of job specialties
  location VARCHAR(100),
  cv_url VARCHAR(255),
  avatar_url VARCHAR(255),
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_jobseeker_user ON job_seekers_profile(user_id);
CREATE INDEX idx_available ON job_seekers_profile(is_available);
```

Exécuter:

```bash
# Connexion et exécution
psql joblink_africa < database-schema.sql

# Vérifier les tables
psql joblink_africa
\dt
```

---

## 🔗 Intégrer Frontend et Backend

### Dans la Signature de `joblink-africa-v1.jsx`

```javascript
// Remplacer la fonction handleSubmit dans SignUpForm

const handleSubmit = async (e) => {
  e.preventDefault();
  
  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3000';
  
  try {
    const response = await fetch(`${backendUrl}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        country: formData.country,
        accountType: accountType,
        companyName: accountType === 'employer' ? formData.companyName : undefined
      })
    });

    const data = await response.json();
    
    if (data.success) {
      // Sauvegarder le token
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      
      // Rediriger
      alert('Bienvenue sur JobLink Africa!');
      // window.location.href = '/dashboard';
    } else {
      alert('Erreur: ' + data.error);
    }
  } catch (error) {
    console.error('Erreur:', error);
    alert('Erreur lors de la création du compte');
  }
};
```

### Variables d'Environnement Frontend

Créer `.env.local`:

```env
REACT_APP_BACKEND_URL=https://your-backend-api.com
REACT_APP_API_KEY=your-api-key-if-needed
```

---

## 🌐 Configuration du Domaine

### Acheter un Domaine

```bash
# Options:
# - Namecheap
# - GoDaddy
# - Domain.com
# - Gandi.net (recommandé)

# Exemple: joblink-africa.com
```

### Pointer vers Vercel (Frontend)

```
1. Aller dans Vercel > Project Settings > Domains
2. Ajouter le domaine: joblink-africa.com
3. Vercel fournit les DNS records
4. Chez le registraire, ajouter les DNS records Vercel
5. Attendre la propagation (24h)
```

### Pointer vers Railway (Backend)

```
1. Railway > Settings > Custom Domain
2. Ajouter: api.joblink-africa.com
3. Copier le CNAME
4. Chez le registraire, créer un CNAME record
5. Attendre la propagation
```

---

## 🔒 Configuration HTTPS

### Automatique avec Vercel/Railway
- Vercel: Certificat SSL automatique
- Railway: Certificat SSL automatique

### Manuel avec Let's Encrypt
```bash
# Installer Certbot
sudo apt install certbot python3-certbot-nginx

# Générer un certificat
sudo certbot certonly --standalone -d joblink-africa.com

# Renouvellement automatique
sudo systemctl enable certbot.timer
```

---

## 🔐 Variables de Production

### Backend (.env production)

```env
DATABASE_URL=postgresql://user:secure-pass@db.railway.app:5432/joblink
JWT_SECRET=super-long-random-key-min-32-characters
PORT=3000
CORS_ORIGIN=https://joblink-africa.com
NODE_ENV=production
LOG_LEVEL=info
```

### Frontend (.env.production)

```env
REACT_APP_BACKEND_URL=https://api.joblink-africa.com
REACT_APP_ENVIRONMENT=production
```

---

## 📊 Monitoring & Uptime

### Uptime Robot (Gratuit)

```
1. Aller à uptime.com
2. Créer un account
3. Ajouter moniteurs:
   - https://joblink-africa.com
   - https://api.joblink-africa.com/health
4. Configurer les alertes
```

### Sentry (Error Tracking)

```javascript
import Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0
});
```

### LogRocket (Session Replay)

```javascript
import LogRocket from 'logrocket';

LogRocket.init('your-app-id');
```

---

## 📈 Performance

### Compression

```javascript
// Dans backend
const compression = require('compression');
app.use(compression());
```

### CDN

```bash
# Cloudflare (Gratuit)
1. Ajouter le site: joblink-africa.com
2. Changer les DNS
3. Activer:
   - Minification CSS/JS
   - Gzip compression
   - Caching
```

### Optimisation Frontend

```javascript
// React
import React, { lazy, Suspense } from 'react';

const SignUpForm = lazy(() => import('./SignUpForm'));

<Suspense fallback={<Loading />}>
  <SignUpForm />
</Suspense>
```

---

## 🧪 Tests en Production

```bash
# Test de l'API
curl https://api.joblink-africa.com/health

# Réponse attendue:
# {"status":"OK","message":"JobLink Africa API is running"}

# Test d'inscription
curl -X POST https://api.joblink-africa.com/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","firstName":"Test","lastName":"User","country":"Bénin","accountType":"job_seeker"}'
```

---

## 📋 Checklist Avant Production

- [ ] Base de données configurée et testée
- [ ] Variables d'environnement définies
- [ ] CORS configuré correctement
- [ ] HTTPS activé
- [ ] Frontend déployé et accessible
- [ ] Backend déployé et accessible
- [ ] Authentification testée (signup/signin)
- [ ] Emails de vérification (optionnel)
- [ ] Monitoring activé
- [ ] Logs configurés
- [ ] Backups automatiques
- [ ] Domain DNS configuré
- [ ] Tests E2E réussis
- [ ] Performance > 90 (PageSpeed Insights)
- [ ] Mobile responsive testé
- [ ] Langues FR/EN testées

---

## 🆘 Troubleshooting

### La base de données n'est pas accessible

```bash
# Vérifier la connexion
psql -d "postgresql://user:password@host:5432/joblink"

# Vérifier les logs
railway logs --service postgres
```

### CORS bloqué

```javascript
// Vérifier CORS_ORIGIN dans .env
// Doit être: https://votre-domaine.com (pas http)

// Si en développement:
CORS_ORIGIN=http://localhost:3000
```

### Token expiré

```bash
# Augmenter la durée (7 jours par défaut)
# Dans backend-starter.js ligne ~X:
# { expiresIn: '30d' }
```

### Base de données pleine

```bash
# Railway: Augmenter le plan
# PostgreSQL local: Nettoyer les logs
sudo -u postgres vacuumdb joblink_africa
```

---

## 🎯 Prochaines Phases

### Immédiatement Après V1

1. **Tableau de bord utilisateur**
2. **Publication d'offres d'emploi**
3. **Système de candidatures**

### Phase 2 (2-3 mois)

4. **Matching intelligent**
5. **Système de messaging**
6. **Notifications**

### Phase 3 (3-6 mois)

7. **Paiements (Stripe/Paypal)**
8. **Abonnements**
9. **Vérification d'identité**

---

## 📞 Support

Pour questions ou problèmes:
- Email: support@joblink-africa.com
- GitHub Issues: https://github.com/yourusername/joblink-africa

---

**Prêt à déployer ! 🚀**

*Construire le recrutement agricole en Afrique.*
