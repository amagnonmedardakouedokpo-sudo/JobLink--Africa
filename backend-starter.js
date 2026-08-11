/**
 * JobLink Africa - Backend Starter
 * Node.js + Express + PostgreSQL
 * 
 * Installation:
 * npm init -y
 * npm install express cors dotenv bcrypt jsonwebtoken pg
 * npm install -D nodemon
 */

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

// ============= CONFIGURATION =============
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// ============= MIDDLEWARE =============
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));
app.use(express.json());

// ============= BASE DE DONNÉES =============
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Test de connexion
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// ============= UTILITAIRES =============

// Générer UUID simple (remplacer par uuid-library en production)
function generateId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// Valider email
function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Valider mot de passe
function isValidPassword(password) {
  return password && password.length >= 6;
}

// ============= ROUTES =============

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'JobLink Africa API is running' });
});

// ============= AUTHENTIFICATION =============

/**
 * POST /api/auth/signup
 * Créer un nouveau compte utilisateur
 */
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, firstName, lastName, phone, country, accountType, companyName } = req.body;

    // Validation
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Email invalide' });
    }
    if (!password || !isValidPassword(password)) {
      return res.status(400).json({ error: 'Mot de passe trop court (min 6 caractères)' });
    }
    if (!firstName || !lastName) {
      return res.status(400).json({ error: 'Prénom et nom requis' });
    }
    if (!accountType || !['job_seeker', 'employer'].includes(accountType)) {
      return res.status(400).json({ error: 'Type de compte invalide' });
    }
    if (accountType === 'employer' && !companyName) {
      return res.status(400).json({ error: 'Nom de l\'exploitation requis' });
    }

    // Vérifier si email existe
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Cet email est déjà utilisé' });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = generateId();

    // Créer l'utilisateur
    await pool.query(
      `INSERT INTO users 
       (id, email, password_hash, first_name, last_name, phone, country, account_type, language) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [userId, email, hashedPassword, firstName, lastName, phone, country, accountType, 'fr']
    );

    // Si employer, créer le profil
    if (accountType === 'employer') {
      const profileId = generateId();
      await pool.query(
        `INSERT INTO employer_profile (id, user_id, company_name) 
         VALUES ($1, $2, $3)`,
        [profileId, userId, companyName]
      );
    }

    // Si job_seeker, créer le profil
    if (accountType === 'job_seeker') {
      const profileId = generateId();
      await pool.query(
        `INSERT INTO job_seekers_profile (id, user_id) 
         VALUES ($1, $2)`,
        [profileId, userId]
      );
    }

    // Créer le token
    const token = jwt.sign(
      { userId, accountType },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès',
      userId,
      token,
      accountType
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du compte' });
  }
});

/**
 * POST /api/auth/signin
 * Se connecter avec email et mot de passe
 */
app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    // Trouver l'utilisateur
    const userResult = await pool.query(
      'SELECT id, password_hash, account_type FROM users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const user = userResult.rows[0];

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Créer le token
    const token = jwt.sign(
      { userId: user.id, accountType: user.account_type },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Connecté avec succès',
      token,
      userId: user.id,
      accountType: user.account_type
    });

  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: 'Erreur lors de la connexion' });
  }
});

/**
 * POST /api/auth/logout
 * Se déconnecter (optionnel, JWT gère automatiquement)
 */
app.post('/api/auth/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Déconnecté avec succès'
  });
});

// ============= MIDDLEWARE DE PROTECTION =============

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Token requis' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalide ou expiré' });
    }
    req.user = user;
    next();
  });
}

// ============= ROUTES UTILISATEUR =============

/**
 * GET /api/users/profile
 * Récupérer le profil de l'utilisateur connecté
 */
app.get('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const userResult = await pool.query(
      'SELECT id, email, first_name, last_name, phone, country, account_type FROM users WHERE id = $1',
      [req.user.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({
      success: true,
      user: userResult.rows[0]
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du profil' });
  }
});

/**
 * PUT /api/users/profile
 * Mettre à jour le profil de l'utilisateur
 */
app.put('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, phone, country } = req.body;

    await pool.query(
      `UPDATE users 
       SET first_name = $1, last_name = $2, phone = $3, country = $4, updated_at = NOW()
       WHERE id = $5`,
      [firstName, lastName, phone, country, req.user.userId]
    );

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès'
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du profil' });
  }
});

// ============= GESTION DES ERREURS =============

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

// ============= DÉMARRAGE =============

app.listen(PORT, () => {
  console.log(`🚀 JobLink Africa API running on http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
});

module.exports = app;

/**
 * SCHEMA SQL À CRÉER:
 * 
 * CREATE TABLE users (
 *   id VARCHAR(255) PRIMARY KEY,
 *   email VARCHAR(255) UNIQUE NOT NULL,
 *   password_hash VARCHAR(255) NOT NULL,
 *   first_name VARCHAR(100) NOT NULL,
 *   last_name VARCHAR(100) NOT NULL,
 *   phone VARCHAR(20),
 *   country VARCHAR(100),
 *   account_type VARCHAR(50) NOT NULL,
 *   language VARCHAR(5) DEFAULT 'fr',
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   is_active BOOLEAN DEFAULT true
 * );
 * 
 * CREATE TABLE employer_profile (
 *   id VARCHAR(255) PRIMARY KEY,
 *   user_id VARCHAR(255) REFERENCES users(id),
 *   company_name VARCHAR(255)
 * );
 * 
 * CREATE TABLE job_seekers_profile (
 *   id VARCHAR(255) PRIMARY KEY,
 *   user_id VARCHAR(255) REFERENCES users(id)
 * );
 * 
 * 
 * EXEMPLE .env:
 * 
 * DATABASE_URL=postgresql://user:password@localhost:5432/joblink_africa
 * JWT_SECRET=your-super-secret-key-change-in-production
 * PORT=3000
 * CORS_ORIGIN=http://localhost:3000
 * NODE_ENV=development
 */
