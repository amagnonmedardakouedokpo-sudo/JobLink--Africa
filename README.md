# 🌾 JobLink Africa - Version 1

**Le recrutement agricole en Afrique.**

Plateforme mobile-first de recrutement spécialisée dans l'agriculture et l'élevage en Afrique.

---

## 📱 Caractéristiques principales

✅ **Mobile-First** - Optimisée pour les téléphones Android  
✅ **Bilingue** - Français (défaut) + Anglais avec sélecteur visible  
✅ **Responsive** - Fonctionne sur tous les appareils  
✅ **Moderne & Professionnelle** - Design inspiré de l'agriculture africaine  
✅ **Architecture Extensible** - Prête pour les futures fonctionnalités  

---

## 🎯 Utilisateurs

### 👨🏾‍🌾 Professionnels Agricoles
- Cherchent des emplois dans l'agriculture et l'élevage
- Peuvent postuler à des offres d'emploi
- Créent un profil avec expérience et compétences

### 🏢 Promoteurs / Exploitants / Entreprises Agricoles
- Recherchent des talents pour leur exploitation
- Publient des offres d'emploi
- Consultent les candidatures

---

## 📦 Ce qui est inclus dans la V1

### ✅ Pages/Fonctionnalités

1. **Page d'Accueil**
   - Présentation de JobLink Africa
   - Slogans français et anglais
   - Description du service
   - CTA "Je cherche un emploi" / "Je cherche un professionnel"
   - Section "Avantages" avec icônes

2. **Navigation**
   - Logo et branding
   - Liens "Se connecter" / "Créer un compte"
   - Sélecteur de langue **FR | EN**
   - Menu responsive pour mobile

3. **Sélecteur de Type de Compte**
   - Choix: Professionnel Agricole OU Promoteur/Exploitant
   - Descriptions claires des deux options
   - Boutons "Continuer" pour chaque rôle

4. **Formulaire d'Inscription**
   - Email, Prénom, Nom, Téléphone, Pays
   - Champs additionnels pour exploitants (Nom de l'entreprise)
   - Mot de passe et confirmation
   - Conditions d'utilisation
   - Lien vers connexion

5. **Formulaire de Connexion**
   - Email et mot de passe
   - Lien pour créer un compte

### ❌ Ce qui N'est PAS dans la V1

- ❌ Système de paiement
- ❌ Abonnements (Standard/Premium/Premium Pro)
- ❌ Vérification de pièces d'identité
- ❌ Tableau de bord utilisateur
- ❌ Publication d'offres/candidatures
- ❌ Matching intelligent par IA
- ❌ Chatbot
- ❌ Autres secteurs (BTP, IT, Transport, Hôtellerie)

---

## 🗂️ Structure du Projet

```
joblink-africa-v1.jsx
├── Traductions (FR/EN)
├── Context API (Gestion de la langue)
├── Composants
│   ├── LanguageSelector
│   ├── NavBar
│   ├── HomePage
│   ├── AccountTypeSelector
│   ├── SignUpForm
│   └── SignInForm
└── État central (pages, type de compte)
```

---

## 🔤 Gestion des Langues

### Structure des Traductions

```javascript
const translations = {
  fr: { key: "valeur française" },
  en: { key: "valeur anglaise" }
}
```

Tous les textes de l'interface sont traduits :
- ✅ Menus et boutons
- ✅ Formulaires
- ✅ Messages et notifications
- ✅ Pages d'aide
- ✅ Messages d'erreur

### Utilisation

```javascript
const { t } = useLanguage();
<button>{t('home_job_seeker')}</button>
```

### Ajouter une nouvelle traduction

1. Ajouter la clé dans `translations.fr` ET `translations.en`
2. Utiliser `t('cle')` dans les composants

---

## 🚀 Comment utiliser

### Installation locale

```bash
# Copier le fichier joblink-africa-v1.jsx
# Installer les dépendances React (si nécessaire)
npm install react lucide-react

# Lancer l'application
npm start
```

### Avec Claude.ai / Claude App

1. Copier le contenu du fichier `joblink-africa-v1.jsx`
2. Créer un nouvel artifact React
3. Coller le code
4. L'application s'exécute immédiatement

---

## 🎨 Design & Couleurs

### Palette de Couleurs

- **Vert** (`#16a34a`) - Couleur principale, agriculture
- **Bleu** (`#2563eb`) - Couleur secondaire, professionnel
- **Ambre/Or** - Accents naturels
- **Gris** - Textes et fonds

### Icônes Utilisées

- 🌾 Agricole, nature
- 👨🏾‍🌾 Professionnel agricole
- 🏢 Entreprise/exploitation
- 🌍 Afrique/monde
- 🚜 Équipement agricole
- 📱 Mobile

---

## 📱 Mobile-First

L'application est entièrement **responsive** :

- **Mobile** (< 768px) : Layout en colonne, menu hamburger
- **Tablet** (768px - 1024px) : Layout mixte
- **Desktop** (> 1024px) : Layout complèt avec navigation large

Tous les boutons et champs sont **optimisés tactiles** pour Android.

---

## 🔄 Navigation & État

L'application gère 5 états de page :

1. `home` - Page d'accueil
2. `account-type` - Sélection du type de compte
3. `signup` - Formulaire d'inscription
4. `signin` - Formulaire de connexion

Navigation gérée par l'état React central.

---

## 💾 Données Actuelles

Les formulaires **affichent actuellement** les données en console :

```javascript
console.log('Form Data:', formData);
```

Pour intégrer avec un backend, remplacer par :

```javascript
await fetch('/api/signup', { method: 'POST', body: JSON.stringify(formData) })
```

---

## 🔒 Métiers Acceptés

**Uniquement agriculture et élevage** :

✅ Ouvrier agricole  
✅ Technicien agricole  
✅ Technicien avicole  
✅ Éleveur  
✅ Technicien d'élevage  
✅ Vétérinaire  
✅ Agronome  
✅ Gestionnaire de ferme  
✅ Tractoriste  
✅ Technicien en nutrition animale  
✅ Responsable de production  
✅ Autres métiers directement liés à l'agriculture/élevage  

---

## 🎯 Prochaines Étapes (Non inclus V1)

### Phase 2 - Tableau de Bord
- Dashboard utilisateur
- Profil complet avec CV/infos entreprise
- Gestion de compte

### Phase 3 - Offres & Candidatures
- Publication d'offres d'emploi
- Système de candidatures
- Notifications

### Phase 4 - Matching
- Suggestions intelligentes
- Filtrage par métier, localisation, expérience
- Favoris et sauvegarde

### Phase 5 - Paiements
- Système d'abonnement
- Offres premium
- Paiements sécurisés (Stripe)

### Phase 6 - Communication
- Messagerie entre utilisateurs
- Notifications
- Support client

---

## 📋 Checklist de Déploiement

### Avant de déployer

- [ ] Tester sur Android (Chrome DevTools)
- [ ] Vérifier la langue par défaut (FR)
- [ ] Tester le sélecteur FR/EN
- [ ] Vérifier la responsivité mobile/desktop
- [ ] Tester tous les formulaires
- [ ] Vérifier les slogans et descriptions

### Infrastructure

- [ ] Choisir un hébergeur (Vercel, Railway, AWS)
- [ ] Configurer un domaine
- [ ] Mettre en place une base de données
- [ ] Configurer les variables d'environnement
- [ ] Ajouter HTTPS
- [ ] Configurer CORS si API externe

---

## 🤝 Support & Contact

Pour questions ou modifications, contactez l'équipe JobLink Africa.

---

## 📄 Licence

JobLink Africa © 2024. Tous droits réservés.

---

**Construire le recrutement agricole en Afrique. 🌾**
