<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\SupportAgent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;
use Illuminate\Support\Facades\DB;

class AuthController extends Controller
{
    /**
     * 🔐 LOGIN – Vérification + blocage si non actif
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required'],
        ]);

        $user = User::where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'Identifiants incorrects',
            ], 401);
        }

        // 🔒 Refuser connexion si compte pas encore approuvé
        if ($user->status !== 'active') {
            return response()->json([
                'message' => "Votre compte n'est pas encore actif. Statut : {$user->status}",
            ], 403);
        }

        // Nettoyage des anciens tokens
        $user->tokens()->delete();

        // Nouveau token
        $token = $user->createToken('api_token')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie',
            'token'   => $token,
            'user'    => $user,
        ]);
    }

    /**
     * 🆕 REGISTER – Utilisateur & Support créés en "pending"
     */
    public function register(Request $request)
    {
        $data = $request->all();

        $validator = Validator::make($data, [
            'role'         => ['required', 'in:user,agent,support'], // "agent" → "support"
            'email'        => ['required', 'email', 'unique:users,email'],
            'password'     => ['required', 'confirmed', Password::min(6)],
            'phone'        => ['nullable', 'string'],
            'name'         => ['nullable', 'string', 'min:2'],
            'speciality'   => ['nullable', 'string'],
            'office'       => ['nullable', 'string'],   // Bureau / Service (texte libre)
            'office_code'  => ['nullable', 'string', 'max:20'], // 🆕 Code bureau (ex: P02)
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        // Normalisation
        $role = $validated['role'] === 'agent' ? 'support' : $validated['role'];

        // Tous les comptes démarrent en pending
        $status = 'pending';

        $user = User::create([
            'name'        => $validated['name'] ?? null,
            'email'       => $validated['email'],
            'phone'       => $validated['phone'] ?? null,
            'office'      => $validated['office'] ?? null,
            'office_code' => $validated['office_code'] ?? null, // 🆕 on enregistre le code bureau
            'role'        => $role,
            'password'    => Hash::make($validated['password']),
            'status'      => $status,
            'speciality'  => $validated['speciality'] ?? null,
        ]);

        return response()->json([
            'message' => "Votre demande d'inscription a été envoyée. Un administrateur doit approuver votre compte.",
            'user'    => $user,
        ], 201);
    }

    /**
     * 👤 INFOS UTILISATEUR CONNECTÉ
     */
    public function me(Request $request)
    {
        return response()->json($request->user());
    }

    /**
     * 🚪 LOGOUT
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnecté',
        ]);
    }

    /**
     * 📥 LISTE DES DEMANDES DE COMPTES EN ATTENTE (admin only)
     */
    public function pendingRequests()
    {
        $pending = User::where('status', 'pending')
            ->orderByDesc('created_at')
            ->get();

        return response()->json($pending);
    }

    /**
     * 📋 LISTE DE TOUS LES UTILISATEURS (Admin Dashboard)
     * Route: GET /api/v1/users   → AuthController@index
     */
    public function index()
    {
        try {
            // On passe par le Query Builder pour être simple et robuste
            $users = DB::table('users')
                ->orderByDesc('created_at')
                ->get();

            return response()->json($users);
        } catch (\Throwable $e) {
            \Log::error('Erreur indexUsers: '.$e->getMessage(), [
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'message' => 'Erreur lors du chargement des utilisateurs.',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * ✅ APPROBATION D’UN COMPTE (admin only)
     */
    public function approve($id)
    {
        $user = User::findOrFail($id);

        if ($user->status !== 'pending') {
            return response()->json([
                'message' => 'Ce compte n’est pas en attente.',
            ], 400);
        }

        $user->status      = 'active';
        $user->approved_by = auth()->id();
        $user->approved_at = now();
        $user->save();

        // Si support → création dans support_agents
        if ($user->role === 'support') {
            SupportAgent::updateOrCreate(
                ['user_id' => $user->id],
                [
                    'name'       => $user->name ?? 'Support',
                    'email'      => $user->email,
                    'phone'      => $user->phone,
                    'speciality' => $user->speciality,
                    'status'     => 'offline',
                ]
            );
        }

        return response()->json([
            'message' => 'Compte approuvé avec succès',
            'user'    => $user,
        ]);
    }

    /**
     * ❌ REFUS DE COMPTE (admin only)
     */
    public function reject($id)
    {
        $user = User::findOrFail($id);

        $user->status = 'rejected';
        $user->save();

        return response()->json([
            'message' => 'Compte refusé',
            'user'    => $user,
        ]);
    }

    /**
     * 📥 Ancienne route : demandes de comptes SUPPORT en attente
     *    → utilisée par /api/v1/support-requests/pending
     */
    public function pendingSupportRequests()
    {
        $pending = User::where('role', 'support')
            ->where('status', 'pending')
            ->select('id', 'name', 'email', 'phone', 'speciality', 'status', 'created_at')
            ->orderByDesc('created_at')
            ->get();

        return response()->json($pending);
    }

    /**
     * ✅ Ancienne route : approbation d'un compte support
     *    → /api/v1/support-requests/{id}/approve
     */
    public function approveSupport($id)
    {
        return $this->approve($id);
    }

    /**
     * ❌ Ancienne route : refus d'un compte support
     *    → /api/v1/support-requests/{id}/reject
     */
    public function rejectSupport($id)
    {
        return $this->reject($id);
    }
}
