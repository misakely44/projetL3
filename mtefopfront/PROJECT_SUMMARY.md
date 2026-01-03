# Résumé du Projet - Système de Gestion IT

## Vue d'ensemble
Application web de gestion de tickets IT et d'équipements pour le Ministère du Tourisme, de l'Environnement et des Parcs (MTEFPLS). Le frontend est développé en React avec TypeScript, et le backend doit être migré de Supabase vers Laravel.

## Technologies Frontend
- **Framework**: React 18.3.1 + Vite
- **Langage**: TypeScript
- **UI**: Tailwind CSS + shadcn/ui
- **Routing**: React Router DOM v6
- **State Management**: React Context API + TanStack Query
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **Charts**: Recharts
- **Notifications**: Sonner (toasts)

## Structure du Projet

### Pages principales
```
src/pages/
├── Auth.tsx              # Page de connexion/inscription
├── Index.tsx             # Dashboard principal
├── Tickets.tsx           # Gestion des tickets
├── Equipment.tsx         # Gestion des équipements
├── Workstations.tsx      # Gestion des postes de travail
├── Maintenance.tsx       # Gestion de la maintenance
├── Reports.tsx           # Rapports et statistiques
├── Users.tsx             # Gestion des utilisateurs
└── Settings.tsx          # Paramètres
```

### Composants clés
```
src/components/
├── auth/
│   ├── LoginForm.tsx           # Formulaire de connexion
│   ├── SignupForm.tsx          # Formulaire d'inscription
│   └── UserMenu.tsx            # Menu utilisateur
├── dashboard/
│   ├── MetricCard.tsx          # Cartes de statistiques
│   ├── TicketsList.tsx         # Liste des tickets
│   ├── RequestsList.tsx        # Liste des demandes
│   ├── EquipmentChart.tsx      # Graphiques équipements
│   └── InventoryManager.tsx    # Gestionnaire d'inventaire
├── forms/
│   ├── NewTicketForm.tsx       # Créer un ticket
│   ├── NewMaintenanceForm.tsx  # Créer une maintenance
│   ├── AddEquipmentForm.tsx    # Ajouter équipement
│   ├── AddWorkstationForm.tsx  # Ajouter poste de travail
│   ├── TransferEquipmentForm.tsx # Transférer équipement
│   └── ExportRequestsForm.tsx  # Exporter demandes
├── DashboardLayout.tsx         # Layout principal
├── DashboardHeader.tsx         # En-tête
├── DashboardSidebar.tsx        # Sidebar navigation
├── GlobalSearch.tsx            # Recherche globale
├── DepartmentSearch.tsx        # Recherche par département
└── NotificationPanel.tsx       # Panneau notifications
```

### Services (Couche d'abstraction API)
```
src/services/
├── api.ts              # Client API de base (gère Laravel/Supabase)
├── authService.ts      # Service d'authentification
└── ticketService.ts    # Service de gestion des tickets
```

### Contextes
```
src/contexts/
└── AuthContext.tsx     # Contexte d'authentification global
```

## Fonctionnalités principales

### 1. Authentification
- Connexion/Inscription
- Gestion de session
- Menu utilisateur
- Protection des routes

### 2. Gestion des tickets
- Créer un ticket (titre, description, priorité, catégorie, demandeur, département)
- Lister les tickets avec filtres (statut, priorité, catégorie)
- Mettre à jour un ticket
- Assigner un ticket à un utilisateur
- Statistiques des tickets (total, ouvert, en cours, résolu, fermé)
- Statuts: open, in_progress, resolved, closed
- Priorités: low, medium, high, urgent
- Catégories: hardware, software, network, access, other

### 3. Gestion des équipements
- Ajouter un équipement
- Transférer un équipement
- Inventaire d'équipements
- Graphiques et statistiques

### 4. Gestion des postes de travail
- Ajouter un poste de travail
- Lister les postes
- Associer équipements

### 5. Maintenance
- Créer des demandes de maintenance
- Suivi des maintenances

### 6. Rapports et statistiques
- Export des données
- Graphiques visuels
- Statistiques temps réel

### 7. Recherche
- Recherche globale
- Recherche par département
- Filtres avancés

## Schéma de Base de Données

### Table: users
```sql
id              UUID PRIMARY KEY DEFAULT gen_random_uuid()
email           VARCHAR(255) UNIQUE NOT NULL
password        VARCHAR(255) NOT NULL
email_verified_at TIMESTAMP NULL
created_at      TIMESTAMP DEFAULT NOW()
updated_at      TIMESTAMP DEFAULT NOW()
```

### Table: tickets
```sql
id                UUID PRIMARY KEY DEFAULT gen_random_uuid()
title             TEXT NOT NULL
description       TEXT
status            VARCHAR(50) DEFAULT 'open' NOT NULL
priority          VARCHAR(50) NOT NULL
category          TEXT NOT NULL
requester_name    TEXT NOT NULL
requester_email   TEXT
department        TEXT
assigned_to       UUID REFERENCES users(id)
created_at        TIMESTAMP DEFAULT NOW() NOT NULL
updated_at        TIMESTAMP DEFAULT NOW() NOT NULL
```

### Tables additionnelles (à créer dans Laravel)
- **equipment**: Gestion des équipements
- **workstations**: Postes de travail
- **maintenance_requests**: Demandes de maintenance
- **departments**: Départements
- **notifications**: Notifications utilisateurs

## Architecture de l'Application

### Pattern d'abstraction API
Le projet utilise une couche d'abstraction permettant de basculer entre Supabase et Laravel:

```typescript
// Configuration via variables d'environnement
VITE_API_URL=https://votre-api-laravel.com
VITE_USE_LARAVEL=true  // Basculer vers Laravel

// Services abstraits
- authService: gère auth Supabase OU Laravel
- ticketService: gère tickets Supabase OU Laravel
```

### Flux d'authentification
1. Utilisateur soumet email/password
2. authService.signIn() appelle Laravel API ou Supabase
3. Token JWT reçu et stocké dans localStorage
4. AuthContext met à jour l'état global
5. Routes protégées vérifient le contexte

### Flux de gestion des tickets
1. Composant appelle ticketService.getTickets()
2. Service détecte backend (Laravel/Supabase)
3. Appel API approprié avec authentification
4. Données formatées et retournées
5. Composant affiche avec React Query (cache, refetch)

## Configuration Laravel requise

### 1. Authentification
- **Package**: Laravel Sanctum
- **Type**: Token-based authentication (SPA)
- **Routes**:
  - POST /api/auth/register
  - POST /api/auth/login
  - POST /api/auth/logout
  - GET /api/auth/me

### 2. Tickets API
- **Routes**:
  - GET /api/tickets (liste avec filtres)
  - GET /api/tickets/{id}
  - POST /api/tickets
  - PUT /api/tickets/{id}
  - DELETE /api/tickets/{id}
  - GET /api/tickets/stats

### 3. CORS
Configurer Laravel pour accepter les requêtes depuis le domaine frontend:
```php
'allowed_origins' => [env('FRONTEND_URL')],
'supports_credentials' => true,
```

### 4. Validation
Tous les endpoints doivent valider les données entrantes avec Laravel Request Validation.

### 5. Middleware
- `auth:sanctum` pour toutes les routes protégées
- Rate limiting pour prévenir les abus

## Points d'attention pour ChatGPT

### 1. Sécurité
- ✅ Hash des mots de passe avec bcrypt
- ✅ Validation de toutes les entrées
- ✅ Protection CSRF
- ✅ Rate limiting
- ✅ Sanitization des données

### 2. Format des réponses API
Les réponses Laravel doivent correspondre exactement au format attendu par le frontend:
```json
{
  "user": { "id": "uuid", "email": "...", ... },
  "token": "sanctum_token"
}
```

### 3. Gestion des erreurs
- Codes HTTP appropriés (200, 201, 400, 401, 404, 422, 500)
- Messages d'erreur clairs en JSON
- Format cohérent pour les erreurs de validation

### 4. Pagination
Liste des tickets doit supporter la pagination:
```json
{
  "data": [...],
  "meta": {
    "current_page": 1,
    "total": 50,
    "per_page": 15
  }
}
```

### 5. Timestamps
- Utiliser `created_at` et `updated_at` automatiques
- Format ISO 8601 pour les timestamps JSON

### 6. UUIDs
- Utiliser UUID v4 pour tous les IDs
- Extension PostgreSQL: `gen_random_uuid()`

## Migration Progressive

### Phase 1: Configuration Laravel ✓
1. Installer Laravel + Sanctum
2. Configurer base de données PostgreSQL
3. Créer migrations pour users et tickets
4. Implémenter AuthController et TicketController

### Phase 2: Tests de l'API
1. Tester tous les endpoints avec Postman/Insomnia
2. Vérifier format des réponses
3. Tester authentification et autorisation

### Phase 3: Basculement Frontend
1. Configurer variables d'environnement:
   - `VITE_API_URL`
   - `VITE_USE_LARAVEL=true`
2. Redéployer le frontend
3. Vérifier fonctionnement complet

### Phase 4: Extensions futures
1. Implémenter tables equipment, workstations, maintenance
2. Ajouter endpoints correspondants
3. Mettre à jour services frontend

## Commandes utiles

### Frontend (Lovable/React)
```bash
npm install          # Installer dépendances
npm run dev         # Lancer serveur dev
npm run build       # Build production
```

### Backend (Laravel - à créer)
```bash
composer install                    # Installer dépendances
php artisan migrate                # Exécuter migrations
php artisan db:seed                # Peupler données test
php artisan serve                  # Lancer serveur dev
php artisan make:controller        # Créer controller
php artisan make:model            # Créer model
php artisan make:migration        # Créer migration
```

## Fichiers de référence

1. **LARAVEL_API_DOCUMENTATION.md**: Documentation complète de l'API Laravel à implémenter
2. **src/services/api.ts**: Client API de base
3. **src/services/authService.ts**: Service d'authentification abstrait
4. **src/services/ticketService.ts**: Service tickets abstrait

## Contact et Support

- **Organisation**: MTEFPLS (Ministère du Tourisme, de l'Environnement et des Parcs)
- **Type d'application**: Gestion interne IT
- **Utilisateurs**: Personnel IT et administrateurs

## Notes importantes

1. Le frontend est prêt pour Laravel, il suffit de configurer les variables d'environnement
2. Toute la logique d'abstraction est déjà implémentée dans les services
3. Le backend Laravel doit respecter exactement les contrats d'API définis
4. La migration peut se faire sans interruption de service (basculement progressif)
5. Les types TypeScript sont définis et ne doivent pas être modifiés

## Prochaines étapes pour ChatGPT

1. Créer un nouveau projet Laravel
2. Configurer PostgreSQL et Sanctum
3. Implémenter les migrations (users, tickets)
4. Créer les Models (User, Ticket)
5. Implémenter les Controllers (AuthController, TicketController)
6. Configurer les routes API
7. Tester avec Postman
8. Fournir les variables d'environnement pour le frontend
