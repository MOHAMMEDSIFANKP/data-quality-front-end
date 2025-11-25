# Data Quality Platform

## 🚀 Plateforme moderne d'analyse de qualité des données

Interface Next.js moderne et optimisée pour visualiser les analyses de profiling générées par le backend Python FastAPI.

## ✨ Fonctionnalités

- ✅ Dashboard interactif avec visualisations
- ✅ Graphiques Recharts (barres, lignes, camemberts)
- ✅ Interface 100% responsive
- ✅ Recherche et filtrage en temps réel
- ✅ Intégration complète avec le backend FastAPI
- ✅ Design moderne avec gradients et animations

## 🛠 Technologies

- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS**
- **Recharts** (graphiques)
- **Lucide React** (icônes)

## 📦 Installation

```bash
# Installer les dépendances
npm install

# Démarrage du backend
cd ../data-quality-backend
python main.py

# Démarrage du frontend
npm run dev
```

## 🌐 Accès

- **Page d'accueil** : http://localhost:3000
- **Dashboard** : http://localhost:3000/dashboard

## ⚙️ Configuration

Le frontend se connecte automatiquement au backend FastAPI sur `http://localhost:8000`.

Pour changer l'URL du backend, créez un fichier `.env.local` :

```env
BACKEND_URL=http://localhost:8000
```

## 📊 API

L'API route Next.js proxy les requêtes vers le backend :

```typescript
GET /api/profiling/{table}?limit=10000
```

## 🎨 Interface

### Page d'accueil
- Design moderne avec gradients
- Cartes de fonctionnalités
- Navigation intuitive

### Dashboard
- **4 cartes statistiques** : Enregistrements, Colonnes, Score, Problèmes
- **Graphique camembert** : Distribution de la qualité
- **Graphique barres** : Top 10 valeurs nulles
- **Graphique ligne** : Complétude par colonne
- **Tableau détaillé** : Toutes les colonnes avec recherche

## 🔧 Développement

```bash
# Mode développement
npm run dev

# Build production
npm run build

# Lancement production
npm start
```

## 📈 Données

Le dashboard affiche :
- Nombre total d'enregistrements
- Nombre de colonnes
- Score de qualité global
- Complétude par colonne
- Pourcentages de valeurs nulles
- Pourcentages de valeurs uniques
- Échantillons de données

## 🎯 Roadmap

- [ ] Export CSV/Excel
- [ ] Historique des profils
- [ ] Comparaison entre profils
- [ ] Alertes automatiques
- [ ] Dashboard personnalisable

## 📝 Licence

Ce projet fait partie du système Data Quality Platform.