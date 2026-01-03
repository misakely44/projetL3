<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SupportAgent;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class SupportAgentController extends Controller
{
    /**
     * 👥 Liste des agents support pour l'interface
     * - Agents liés à un user "support" actif
     * - + Agents créés manuellement sans user_id (anciens agents)
     *   → pour ne pas les faire disparaître de l'interface admin
     */
    public function index(): JsonResponse
    {
        $agents = SupportAgent::with('user')
            ->where(function ($q) {
                // 1️⃣ Agents liés à un user support actif
                $q->whereHas('user', function ($q2) {
                    $q2->where('status', 'active')
                       ->whereRaw('LOWER(role) = ?', ['support']);
                })
                // 2️⃣ OU agents sans user_id (créés manuellement)
                ->orWhereNull('user_id');
            })
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $agents]);
    }

    public function show($id): JsonResponse
    {
        $agent = SupportAgent::find($id);
        if (!$agent) {
            return response()->json(['message' => 'Agent non trouvé'], 404);
        }
        return response()->json(['data' => $agent]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:100',
            'email'       => 'nullable|email',
            'phone'       => 'nullable|string|max:20',
            'speciality'  => 'nullable|string|max:100',
            'user_id'     => 'nullable|exists:users,id',
            'status'      => 'nullable|in:online,offline',
        ]);

        // status par défaut = offline si non envoyé
        if (!isset($validated['status'])) {
            $validated['status'] = 'offline';
        }

        $agent = SupportAgent::create($validated);

        return response()->json([
            'data'    => $agent,
            'message' => '✅ Agent ajouté avec succès',
        ], 201);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $agent = SupportAgent::findOrFail($id);

        $validated = $request->validate([
            'name'        => 'sometimes|string|max:100',
            'email'       => 'sometimes|nullable|email',
            'phone'       => 'sometimes|nullable|string|max:20',
            'speciality'  => 'sometimes|nullable|string|max:100',
            'status'      => 'sometimes|in:online,offline',
        ]);

        $agent->update($validated);

        return response()->json([
            'data'    => $agent,
            'message' => '✏️ Agent modifié',
        ]);
    }

    /**
     * ✅ Bascule / met à jour le statut (online/offline)
     * - Si body.status est fourni → applique cette valeur
     * - Sinon → toggle
     * - Si on passe à offline → détache les tickets liés (assigned_to / resolved_by via user_id)
     */
    public function updateStatus(Request $request, $id): JsonResponse
    {
        $agent = SupportAgent::find($id);
        if (!$agent) {
            return response()->json(['message' => 'Agent non trouvé'], 404);
        }

        $validated = $request->validate([
            'status' => 'nullable|in:online,offline',
        ]);

        try {
            DB::transaction(function () use ($agent, $validated) {
                // Déterminer la nouvelle valeur
                if (isset($validated['status'])) {
                    $newStatus = $validated['status'];
                } else {
                    $newStatus = $agent->status === 'online' ? 'offline' : 'online';
                }

                // Si on désactive (offline), détacher les tickets reliés au user_id
                if ($newStatus === 'offline') {
                    $userId = $agent->user_id ?? null;
                    if ($userId) {
                        if (Schema::hasColumn('tickets', 'assigned_to')) {
                            Ticket::where('assigned_to', $userId)->update(['assigned_to' => null]);
                        }
                        if (Schema::hasColumn('tickets', 'resolved_by')) {
                            Ticket::where('resolved_by', $userId)->update(['resolved_by' => null]);
                        }
                    }
                }

                // Enregistrer le nouveau statut
                $agent->status = $newStatus;
                $agent->save();
            });

            // Recharger l'agent à jour
            $agent->refresh();

            return response()->json([
                'message' => '✅ Statut mis à jour',
                'data'    => $agent,
            ]);
        } catch (\Throwable $e) {
            Log::error('Mise à jour statut agent échouée', [
                'agent_id' => $agent->id,
                'error'    => $e->getMessage(),
            ]);

            return response()->json([
                'message' => 'Erreur lors de la mise à jour du statut',
                'error'   => app()->environment('local') ? $e->getMessage() : null,
            ], 500);
        }
    }

    /**
     * Supprime un agent en détachant d'abord les tickets liés
     * via user_id éventuel → assigned_to / resolved_by (selon ton schéma).
     */
    public function destroy($id): JsonResponse
    {
        $agent = SupportAgent::find($id);
        if (!$agent) {
            return response()->json(['message' => 'Agent non trouvé'], 404);
        }

        try {
            DB::transaction(function () use ($agent) {
                // Selon ton modèle: si tickets.assigned_to / resolved_by référencent users.id
                $userId = $agent->user_id ?? null;

                if ($userId) {
                    if (Schema::hasColumn('tickets', 'assigned_to')) {
                        Ticket::where('assigned_to', $userId)->update(['assigned_to' => null]);
                    }
                    if (Schema::hasColumn('tickets', 'resolved_by')) {
                        Ticket::where('resolved_by', $userId)->update(['resolved_by' => null]);
                    }
                }

                $agent->delete();
            });

            return response()->json(['message' => '🗑️ Agent supprimé'], 200);
        } catch (\Throwable $e) {
            Log::error('Suppression agent échouée', [
                'agent_id' => $agent->id,
                'error'    => $e->getMessage(),
            ]);

            return response()->json([
                'message' => 'Erreur lors de la suppression',
                'error'   => app()->environment('local') ? $e->getMessage() : null,
            ], 500);
        }
    }
}
