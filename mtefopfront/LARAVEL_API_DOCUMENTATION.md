# Documentation des Endpoints Laravel API

Cette documentation décrit tous les endpoints API que vous devez créer dans Laravel pour remplacer Supabase.

## Configuration

### Variables d'environnement (Frontend React)

Ajoutez ces variables dans votre configuration de déploiement (pas de fichier .env dans Lovable):

```
VITE_API_URL=https://votre-api-laravel.com
VITE_USE_LARAVEL=true
```

### Configuration Laravel

- Base de données: PostgreSQL (ou MySQL selon votre préférence)
- Authentification: Laravel Sanctum (recommandé pour API SPA)
- CORS: Configurer pour accepter les requêtes du frontend

## Structure de la Base de Données

### Table: users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email_verified_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: tickets
```sql
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'open' NOT NULL,
    priority VARCHAR(50) NOT NULL,
    category TEXT NOT NULL,
    requester_name TEXT NOT NULL,
    requester_email TEXT,
    department TEXT,
    assigned_to UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);
```

## Endpoints API

### Authentication

#### POST /api/auth/register
Créer un nouveau compte utilisateur.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response Success (201):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "email_verified_at": null,
    "created_at": "2025-10-02T08:00:00Z",
    "updated_at": "2025-10-02T08:00:00Z"
  },
  "token": "sanctum_token_here"
}
```

**Response Error (422):**
```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": ["The email has already been taken."]
  }
}
```

---

#### POST /api/auth/login
Connexion utilisateur.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response Success (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "email_verified_at": null,
    "created_at": "2025-10-02T08:00:00Z",
    "updated_at": "2025-10-02T08:00:00Z"
  },
  "token": "sanctum_token_here"
}
```

**Response Error (401):**
```json
{
  "message": "Invalid credentials"
}
```

---

#### POST /api/auth/logout
Déconnexion utilisateur (requiert authentification).

**Headers:**
```
Authorization: Bearer {token}
```

**Response Success (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

#### GET /api/auth/me
Obtenir les informations de l'utilisateur connecté.

**Headers:**
```
Authorization: Bearer {token}
```

**Response Success (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "email_verified_at": null,
    "created_at": "2025-10-02T08:00:00Z",
    "updated_at": "2025-10-02T08:00:00Z"
  }
}
```

**Response Error (401):**
```json
{
  "message": "Unauthenticated"
}
```

---

### Tickets Management

#### GET /api/tickets
Récupérer tous les tickets.

**Query Parameters (optionnels):**
- `status`: Filtrer par statut (open, in_progress, resolved, closed)
- `priority`: Filtrer par priorité
- `category`: Filtrer par catégorie
- `page`: Numéro de page (pagination)
- `per_page`: Nombre d'éléments par page

**Headers:**
```
Authorization: Bearer {token}
```

**Response Success (200):**
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Problème d'imprimante",
      "description": "L'imprimante ne fonctionne pas",
      "status": "open",
      "priority": "high",
      "category": "hardware",
      "requester_name": "Jean Dupont",
      "requester_email": "jean@example.com",
      "department": "IT",
      "assigned_to": null,
      "created_at": "2025-10-02T08:00:00Z",
      "updated_at": "2025-10-02T08:00:00Z"
    }
  ],
  "meta": {
    "current_page": 1,
    "total": 50,
    "per_page": 15
  }
}
```

---

#### GET /api/tickets/{id}
Récupérer un ticket spécifique.

**Headers:**
```
Authorization: Bearer {token}
```

**Response Success (200):**
```json
{
  "id": "uuid",
  "title": "Problème d'imprimante",
  "description": "L'imprimante ne fonctionne pas",
  "status": "open",
  "priority": "high",
  "category": "hardware",
  "requester_name": "Jean Dupont",
  "requester_email": "jean@example.com",
  "department": "IT",
  "assigned_to": null,
  "created_at": "2025-10-02T08:00:00Z",
  "updated_at": "2025-10-02T08:00:00Z"
}
```

**Response Error (404):**
```json
{
  "message": "Ticket not found"
}
```

---

#### POST /api/tickets
Créer un nouveau ticket.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Problème d'imprimante",
  "description": "L'imprimante ne fonctionne pas",
  "priority": "high",
  "category": "hardware",
  "requester_name": "Jean Dupont",
  "requester_email": "jean@example.com",
  "department": "IT"
}
```

**Response Success (201):**
```json
{
  "id": "uuid",
  "title": "Problème d'imprimante",
  "description": "L'imprimante ne fonctionne pas",
  "status": "open",
  "priority": "high",
  "category": "hardware",
  "requester_name": "Jean Dupont",
  "requester_email": "jean@example.com",
  "department": "IT",
  "assigned_to": null,
  "created_at": "2025-10-02T08:00:00Z",
  "updated_at": "2025-10-02T08:00:00Z"
}
```

---

#### PUT /api/tickets/{id}
Mettre à jour un ticket existant.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body (tous les champs sont optionnels):**
```json
{
  "title": "Nouveau titre",
  "description": "Nouvelle description",
  "status": "in_progress",
  "priority": "medium",
  "category": "software",
  "assigned_to": "user_uuid",
  "department": "Support"
}
```

**Response Success (200):**
```json
{
  "id": "uuid",
  "title": "Nouveau titre",
  "description": "Nouvelle description",
  "status": "in_progress",
  "priority": "medium",
  "category": "software",
  "requester_name": "Jean Dupont",
  "requester_email": "jean@example.com",
  "department": "Support",
  "assigned_to": "user_uuid",
  "created_at": "2025-10-02T08:00:00Z",
  "updated_at": "2025-10-02T09:00:00Z"
}
```

---

#### DELETE /api/tickets/{id}
Supprimer un ticket.

**Headers:**
```
Authorization: Bearer {token}
```

**Response Success (200):**
```json
{
  "message": "Ticket deleted successfully"
}
```

**Response Error (404):**
```json
{
  "message": "Ticket not found"
}
```

---

#### GET /api/tickets/stats
Récupérer les statistiques des tickets.

**Headers:**
```
Authorization: Bearer {token}
```

**Response Success (200):**
```json
{
  "total": 150,
  "open": 45,
  "in_progress": 32,
  "resolved": 50,
  "closed": 23
}
```

---

## Exemples de Code Laravel

### AuthController.php
```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'email' => 'required|email|unique:users',
            'password' => 'required|min:8',
        ]);

        $user = User::create([
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid credentials'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user(),
        ]);
    }
}
```

### TicketController.php
```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\Request;

class TicketController extends Controller
{
    public function index(Request $request)
    {
        $query = Ticket::query();

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('priority')) {
            $query->where('priority', $request->priority);
        }

        if ($request->has('category')) {
            $query->where('category', $request->category);
        }

        $tickets = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 15));

        return response()->json($tickets);
    }

    public function show($id)
    {
        $ticket = Ticket::findOrFail($id);
        return response()->json($ticket);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string',
            'description' => 'nullable|string',
            'priority' => 'required|string',
            'category' => 'required|string',
            'requester_name' => 'required|string',
            'requester_email' => 'nullable|email',
            'department' => 'nullable|string',
        ]);

        $ticket = Ticket::create(array_merge($validated, [
            'status' => 'open',
        ]));

        return response()->json($ticket, 201);
    }

    public function update(Request $request, $id)
    {
        $ticket = Ticket::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|string',
            'description' => 'sometimes|nullable|string',
            'status' => 'sometimes|string',
            'priority' => 'sometimes|string',
            'category' => 'sometimes|string',
            'assigned_to' => 'sometimes|nullable|uuid',
            'department' => 'sometimes|nullable|string',
        ]);

        $ticket->update($validated);

        return response()->json($ticket);
    }

    public function destroy($id)
    {
        $ticket = Ticket::findOrFail($id);
        $ticket->delete();

        return response()->json([
            'message' => 'Ticket deleted successfully',
        ]);
    }

    public function stats()
    {
        $total = Ticket::count();
        $open = Ticket::where('status', 'open')->count();
        $inProgress = Ticket::where('status', 'in_progress')->count();
        $resolved = Ticket::where('status', 'resolved')->count();
        $closed = Ticket::where('status', 'closed')->count();

        return response()->json([
            'total' => $total,
            'open' => $open,
            'in_progress' => $inProgress,
            'resolved' => $resolved,
            'closed' => $closed,
        ]);
    }
}
```

### Routes (api.php)
```php
<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TicketController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    
    Route::get('/tickets', [TicketController::class, 'index']);
    Route::get('/tickets/stats', [TicketController::class, 'stats']);
    Route::get('/tickets/{id}', [TicketController::class, 'show']);
    Route::post('/tickets', [TicketController::class, 'store']);
    Route::put('/tickets/{id}', [TicketController::class, 'update']);
    Route::delete('/tickets/{id}', [TicketController::class, 'destroy']);
});
```

## Migration du Frontend vers Laravel

### Étape 1: Configurer les variables d'environnement
Dans votre plateforme de déploiement, ajoutez:
```
VITE_API_URL=https://votre-api-laravel.com
VITE_USE_LARAVEL=true
```

### Étape 2: Tester l'API Laravel
Assurez-vous que tous les endpoints fonctionnent correctement.

### Étape 3: Redéployer le frontend
Le frontend utilisera automatiquement l'API Laravel au lieu de Supabase.

## Notes Importantes

1. **CORS**: Configurez Laravel pour accepter les requêtes cross-origin depuis votre domaine frontend
2. **Validation**: Ajoutez une validation appropriée pour tous les endpoints
3. **Pagination**: Implémentez la pagination pour les listes de tickets
4. **Erreurs**: Utilisez les codes HTTP appropriés et des messages d'erreur clairs
5. **Sécurité**: 
   - Hash les mots de passe avec bcrypt
   - Utilisez Laravel Sanctum pour l'authentification API
   - Validez toutes les entrées utilisateur
   - Implémentez le rate limiting
6. **Tests**: Créez des tests unitaires et d'intégration pour tous les endpoints

## Schéma de Migration

Le projet frontend est conçu pour fonctionner avec les deux backends simultanément:
- Si `VITE_USE_LARAVEL=true`, le frontend utilise l'API Laravel
- Sinon, il continue d'utiliser Supabase

Cela permet une migration progressive et des tests sans interruption de service.
