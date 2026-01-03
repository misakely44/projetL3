<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class TicketController extends Controller
{
    /**
     * 🧾 Liste tous les tickets (pour l’admin)
     */
    public function index()
    {
        $tickets = Ticket::latest()->get()->map(function ($ticket) {
            return [
                'id'              => $ticket->id,
                'title'           => $ticket->title,
                'description'     => $ticket->description,
                'category'        => $ticket->category,
                'priority'        => $ticket->priority,
                'status'          => $ticket->status,
                'requester_name'  => $ticket->requester_name ?? $ticket->user_name,
                'location'        => $ticket->location ?? null,
                'department'      => $ticket->department ?? null,
                'assigned_to'     => $ticket->assigned_to ?? null, // id de l’agent support
                // 🆕 on expose aussi l'équipement lié (pour la vue admin/support)
                'equipment_id'    => $ticket->equipment_id ?? null,
                'created_at'      => $ticket->created_at,
                'updated_at'      => $ticket->updated_at,
            ];
        });

        return response()->json([
            'data'    => $tickets->values()->toArray(),
            'message' => '✅ Liste des tickets chargée avec succès',
        ], 200);
    }

    /**
     * 🔍 Affiche un ticket par ID
     */
    public function show($id)
    {
        $ticket = Ticket::find($id);

        if (! $ticket) {
            return response()->json(['error' => 'Ticket non trouvé'], 404);
        }

        return response()->json([
            'data' => $ticket,
        ], 200);
    }

    /**
     * ➕ Création d’un ticket (portail UTILISATEUR)
     *
     * Le front envoie typiquement :
     *  - subject       : sujet du ticket
     *  - description   : description détaillée
     *  - priority      : "Basse" | "Normale" | "Haute" | "Urgente"
     *  - requester_name / location / department (optionnels)
     *  - 🆕 equipment_id : id du matériel (optionnel, pour "Déclarer maintenance")
     */
    public function store(Request $request)
    {
        // 🧪 Validation adaptée au formulaire utilisateur
        $validator = Validator::make($request->all(), [
            'subject'        => 'required|string|max:255',
            'description'    => 'required|string',
            'priority'       => 'required|string',
            'requester_name' => 'nullable|string|max:100',
            'location'       => 'nullable|string|max:150',
            'department'     => 'nullable|string|max:100',
            // 🆕 matériel concerné par le ticket
            'equipment_id'   => 'nullable|integer|exists:equipments,id',
            // category & status seront gérés côté backend
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Erreur de validation des champs',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        // 🔁 Mapping des labels FR de priorité vers low|medium|high|urgent
        $priority = strtolower($validated['priority']);

        switch ($priority) {
            case 'basse':
            case 'faible':
                $priority = 'low';
                break;

            case 'normale':
            case 'moyenne':
                $priority = 'medium';
                break;

            case 'haute':
                $priority = 'high';
                break;

            case 'urgente':
                $priority = 'urgent';
                break;

            // si le front envoie déjà low|medium|high|urgent, on garde
            case 'low':
            case 'medium':
            case 'high':
            case 'urgent':
                break;

            default:
                $priority = 'medium';
                break;
        }

        // 🆕 Création du ticket avec valeurs par défaut
        $ticket = Ticket::create([
            'title'          => $validated['subject'],
            'description'    => $validated['description'],
            'category'       => $request->input('category', 'Incident'), // valeur par défaut
            'priority'       => $priority,
            'status'         => 'open', // toujours "open" à la création
            'requester_name' => $validated['requester_name']
                                ?? $request->input('requester_name')
                                ?? 'Utilisateur portail',
            'location'       => $validated['location']   ?? null,
            'department'     => $validated['department'] ?? null,
            // 🆕 matériel lié (pour "Déclarer maintenance")
            'equipment_id'   => $validated['equipment_id'] ?? null,
        ]);

        return response()->json([
            'data'    => $ticket,
            'message' => '✅ Ticket créé avec succès',
        ], 201);
    }

    /**
     * ✏️ Mise à jour d’un ticket (côté admin ou support)
     */
    public function update(Request $request, $id)
    {
        $ticket = Ticket::find($id);

        if (! $ticket) {
            return response()->json(['error' => '❌ Ticket non trouvé'], 404);
        }

        $validator = Validator::make($request->all(), [
            'title'          => 'sometimes|string|max:255',
            'description'    => 'sometimes|nullable|string',
            'category'       => 'sometimes|string|max:100',
            'priority'       => 'sometimes|in:low,medium,high,urgent',
            'status'         => 'sometimes|in:open,in_progress,resolved,closed',
            'requester_name' => 'sometimes|nullable|string|max:100',
            'location'       => 'sometimes|nullable|string|max:150',
            'department'     => 'sometimes|nullable|string|max:100',
            'assigned_to'    => 'sometimes|nullable|integer',
            // 🆕 possibilité de modifier le matériel associé
            'equipment_id'   => 'sometimes|nullable|integer|exists:equipments,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Erreur de validation',
                'errors'  => $validator->errors(),
            ], 422);
        }

        $ticket->fill($validator->validated());
        $ticket->updated_at = now();
        $ticket->save();

        return response()->json([
            'data'    => $ticket,
            'message' => '✏️ Ticket mis à jour avec succès',
        ], 200);
    }

    /**
     * 🗑️ Suppression d’un ticket
     */
    public function destroy($id)
    {
        $ticket = Ticket::find($id);

        if (! $ticket) {
            return response()->json(['error' => '❌ Ticket non trouvé'], 404);
        }

        try {
            $ticket->delete();

            return response()->json([
                'message' => '🗑️ Ticket supprimé avec succès',
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'error'   => 'Erreur lors de la suppression',
                'details' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * 📊 Statistiques globales (pour le dashboard admin)
     */
    public function stats()
    {
        $today = Carbon::today();
        $now   = Carbon::now();

        $stats = [
            'total'          => Ticket::count(),
            'open'           => Ticket::where('status', 'open')->count(),
            'in_progress'    => Ticket::where('status', 'in_progress')->count(),
            'closed'         => Ticket::where('status', 'closed')->count(),
            'new_today'      => Ticket::whereDate('created_at', $today)->count(),
            'resolved_today' => Ticket::where('status', 'closed')
                                     ->whereDate('updated_at', $today)
                                     ->count(),
        ];

        return response()->json([
            'data'    => $stats,
            'date'    => $now->toDateString(),
            'message' => '📈 Statistiques du jour chargées avec succès',
        ], 200);
    }

    /**
     * 🎯 Assigner un agent support à un ticket (côté ADMIN)
     *
     * Front : PUT /v1/tickets/{id}/assign
     * body : { assigned_to: support_agent_id }
     */
    public function assign(Request $request, $id)
    {
        $request->validate([
            'assigned_to' => 'required|exists:support_agents,id',
        ]);

        $ticket = Ticket::findOrFail($id);

        $ticket->assigned_to = $request->assigned_to;
        $ticket->status      = 'in_progress'; // le ticket passe en traitement
        $ticket->save();

        return response()->json([
            'message' => '✅ Ticket assigné avec succès !',
            'data'    => $ticket,
        ]);
    }

    /* ============================================================
     * ✅✅✅ AJOUTS POUR LA MAINTENANCE (sans toucher tes méthodes)
     * ============================================================ */

    /**
     * 🔧 Liste des maintenances (tickets liés à un équipement)
     * GET /api/v1/maintenances (ADMIN)
     */
    public function maintenances()
    {
        $tickets = Ticket::query()
            ->whereNotNull('equipment_id')
            ->latest()
            ->get()
            ->map(function ($ticket) {
                // statut maintenance côté UI :
                // - pas assigné => planifiée
                // - assigné + pas clôturé => en_cours
                // - clôturé/résolu => terminée
                $maintenance_status = 'planifiée';

                if (!empty($ticket->assigned_to)) {
                    $maintenance_status = in_array($ticket->status, ['resolved', 'closed'], true)
                        ? 'terminée'
                        : 'en_cours';
                }

                return [
                    'id'                 => $ticket->id,
                    'title'              => $ticket->title,
                    'description'        => $ticket->description,
                    'category'           => $ticket->category,
                    'priority'           => $ticket->priority,
                    'status'             => $ticket->status,
                    'maintenance_status' => $maintenance_status,
                    'requester_name'     => $ticket->requester_name ?? $ticket->user_name,
                    'location'           => $ticket->location ?? null,
                    'department'         => $ticket->department ?? null,
                    'assigned_to'        => $ticket->assigned_to ?? null,
                    'equipment_id'       => $ticket->equipment_id ?? null,
                    'created_at'         => $ticket->created_at,
                    'updated_at'         => $ticket->updated_at,
                ];
            });

        return response()->json([
            'data'    => $tickets->values()->toArray(),
            'message' => '✅ Liste des maintenances chargée avec succès',
        ], 200);
    }

    /**
     * 🧑‍🔧 Assigner une maintenance à un agent support (ADMIN)
     * PUT /api/v1/maintenances/{ticket}/assign
     * body : { assigned_to: support_agent_id }
     *
     * ⚠️ Ici on NE met PAS automatiquement "en_cours".
     * L'admin assigne seulement, puis l'agent décidera "en_cours" / "terminée".
     */
    public function assignMaintenance(Request $request, $id)
    {
        $request->validate([
            'assigned_to' => 'required|exists:support_agents,id',
        ]);

        $ticket = Ticket::findOrFail($id);

        // sécurité : on n'assigne que des tickets "maintenance" (liés à un matériel)
        if (empty($ticket->equipment_id)) {
            return response()->json([
                'message' => "❌ Ce ticket n'est pas une maintenance (equipment_id manquant).",
            ], 422);
        }

        $ticket->assigned_to = $request->assigned_to;

        // on garde le status tel quel (souvent 'open') -> l'agent le mettra en 'in_progress' puis 'resolved/closed'
        $ticket->updated_at = now();
        $ticket->save();

        return response()->json([
            'message' => '✅ Maintenance assignée avec succès !',
            'data'    => $ticket,
        ], 200);
    }
}
