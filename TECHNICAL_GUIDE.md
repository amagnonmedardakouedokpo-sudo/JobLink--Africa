# 🔧 JobLink Africa - Guide Technique

Documentation pour les développeurs backend et DevOps.

---

## 📡 API Endpoints (À créer)

### 1. Authentification

#### POST `/api/auth/signup`

```javascript
// Body
{
  email: "user@example.com",
  password: "encrypted",
  firstName: "Jean",
  lastName: "Dupont",
  phone: "+229XXXXXXXX",
  country: "Bénin",
  accountType: "job_seeker" | "employer",
  companyName: "string" // Si employer
}

// Response
{
  success: true,
  userId: "uuid",
  message: "Account created successfully"
}
```

#### POST `/api/auth/signin`

```javascript
// Body
{
  email: "user@example.com",
  password: "encrypted"
}

// Response
{
  success: true,
  token: "jwt_token",
  userId: "uuid",
  accountType: "job_seeker" | "employer"
}
```

#### POST `/api/auth/logout`

```javascript
// Response
{
  success: true,
  message: "Logged out successfully"
}
```

---

## 💾 Schéma de Base de Données

### Table: `users`

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  country VARCHAR(100),
  account_type ENUM('job_seeker', 'employer') NOT NULL,
  language VARCHAR(5) DEFAULT 'fr',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false
);

CREATE INDEX idx_email ON users(email);
CREATE INDEX idx_account_type ON users(account_type);
```

### Table: `job_seekers_profile`

```sql
CREATE TABLE job_seekers_profile (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  bio TEXT,
  years_experience INT,
  specializations JSON, -- ["Technicien agricole", "Agronome"]
  location VARCHAR(100),
  cv_url VARCHAR(255),
  avatar_url VARCHAR(255),
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Table: `employer_profile`

```sql
CREATE TABLE employer_profile (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(255) NOT NULL,
  company_description TEXT,
  company_size ENUM('1-10', '10-50', '50-200', '200+'),
  farm_type ENUM('crop', 'livestock', 'both'),
  location VARCHAR(100),
  logo_url VARCHAR(255),
  website VARCHAR(255),
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔐 Sécurité

### Authentification

```javascript
// Utiliser JWT pour les sessions
// Token doit inclure:
{
  userId: "uuid",
  accountType: "job_seeker" | "employer",
  iat: timestamp,
  exp: timestamp + 7days
}

// Header: Authorization: Bearer <token>
```

### Chiffrement des Mots de Passe

```javascript
// Utiliser bcrypt ou argon2
const bcrypt = require('bcrypt');
const hashedPassword = await bcrypt.hash(password, 10);
```

### Validation des Emails

```javascript
// Utiliser regex ou email-validator
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
```

### CORS (Cross-Origin Resource Sharing)

```javascript
// Activer CORS pour le frontend
const cors = require('cors');
app.use(cors({
  origin: ['https://yourdomain.com', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
```

---

## 🌐 Déploiement

### Stack Recommandée

**Frontend** :
- React 18+
- Tailwind CSS
- Lucide React (icônes)
- Hébergement: Vercel, Netlify

**Backend** :
- Node.js (Express) ou Python (FastAPI)
- PostgreSQL ou MongoDB
- Redis (caching/sessions)
- Hébergement: Railway, Heroku, AWS

### Variables d'Environnement (.env)

```env
# Backend
DATABASE_URL=postgresql://user:pass@localhost/joblink
JWT_SECRET=your_secret_key
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://joblink-africa.com

# Email (pour confirmations)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_password

# Stripe (Phase paiements)
STRIPE_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
```

---

## 📊 Gestion d'État Frontend

### Context API (Déjà implémentée)

```javascript
// LanguageContext pour multilingue
const { language, t, toggleLanguage } = useLanguage();

// À ajouter plus tard:
// - AuthContext (utilisateur connecté, token)
// - JobsContext (offres d'emploi)
// - ProfileContext (profil utilisateur)
```

### Intégration Backend

```javascript
// Dans SignUpForm.jsx
const handleSubmit = async (e) => {
  e.preventDefault();
  
  try {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        accountType: accountType
      })
    });
    
    const data = await response.json();
    if (data.success) {
      // Rediriger vers dashboard
      navigate('/dashboard');
    }
  } catch (error) {
    console.error('Signup error:', error);
  }
};
```

---

## 📱 Adaptation Android

### Manifest (React Native si besoin)

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
  
  <application
    android:label="JobLink Africa"
    android:icon="@mipmap/ic_launcher">
    <!-- ... -->
  </application>
</manifest>
```

### Ou Web (PWA)

```javascript
// manifest.json
{
  "name": "JobLink Africa",
  "short_name": "JobLink",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#16a34a",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

---

## 🧪 Tests

### Tests Unitaires

```javascript
// test/auth.test.js
describe('Authentication', () => {
  it('should create user with valid email', () => {
    // ...
  });
  
  it('should reject duplicate email', () => {
    // ...
  });
  
  it('should hash password', () => {
    // ...
  });
});
```

### Tests E2E (Cypress)

```javascript
// cypress/e2e/signup.cy.js
describe('Sign Up Flow', () => {
  it('should complete job seeker signup', () => {
    cy.visit('/');
    cy.contains('Je cherche un emploi').click();
    cy.get('input[name="email"]').type('test@example.com');
    // ...
    cy.contains('Créer mon compte').click();
  });
});
```

---

## 🚀 Pipeline CI/CD

### GitHub Actions

```yaml
name: Deploy JobLink Africa

on:
  push:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm test
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v2
      - run: npm run deploy
```

---

## 📈 Monitoring & Logging

### Logs

```javascript
// Utiliser Winston ou Pino
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

### Error Tracking

```javascript
// Sentry ou Rollbar
const Sentry = require("@sentry/node");

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});
```

---

## 🔄 Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limite de 100 requêtes par fenêtre
});

app.use('/api/', limiter);
```

---

## 📞 Prochaines Intégrations

### Phase 2
- [ ] Email validation (nodemailer)
- [ ] Password reset
- [ ] 2FA (Two-Factor Authentication)

### Phase 3
- [ ] SMS pour notifications
- [ ] Push notifications
- [ ] Webhooks

### Phase 4
- [ ] Payment processing (Stripe)
- [ ] File upload (CloudFlare, AWS S3)
- [ ] Search engine (Elasticsearch)

---

## 🎯 Checklist Backend

- [ ] Base de données configurée
- [ ] API endpoints implémentés
- [ ] Authentification JWT
- [ ] CORS configuré
- [ ] Validation des inputs
- [ ] Gestion des erreurs
- [ ] Logging activé
- [ ] Tests écrits
- [ ] Documentation API (Swagger)
- [ ] Pipeline CI/CD
- [ ] Monitoring configuré

---

**Prêt à construire ! 🚀**
