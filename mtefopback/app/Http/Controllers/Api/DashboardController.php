<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

// ⚠️ Adapte les namespaces si tes modèles ne sont pas ici
use App\Models\Ticket;
use App\Models\Equipment;
use App\Models\User;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $today = Carbon::today();

        // ---------------------------
        // ✅ TICKETS
        // ---------------------------
        $ticketsOpen = Ticket::whereIn('status', ['open', 'pending'])->count();
        $ticketsInProgress = Ticket::whereIn('status', ['in_progress', 'assigned'])->count();

        // “résolu aujourd’hui”
        // -> On se base sur status + updated_at (si tu as resolved_at, remplace updated_at par resolved_at)
        $ticketsResolvedToday = Ticket::whereIn('status', ['resolved', 'closed'])
            ->whereDate('updated_at', $today)
            ->count();

        // “nouveaux tickets aujourd’hui”
        $ticketsNewToday = Ticket::whereDate('created_at', $today)->count();

        // Temps de résolution moyen (en heures)
        // Hypothèse: un ticket “resolved/closed” => resolved_at sinon updated_at
        // Si tu as une colonne resolved_at / closed_at, remplace ici.
        $avgResolutionHours = (float) Ticket::whereIn('status', ['resolved', 'closed'])
            ->select(DB::raw('AVG(TIMESTAMPDIFF(MINUTE, created_at, updated_at)) as avg_minutes'))
            ->value('avg_minutes');

        $avgResolutionHours = $avgResolutionHours > 0 ? round(($avgResolutionHours / 60), 1) : 0;

        // ---------------------------
        // ✅ EQUIPEMENTS
        // ---------------------------
        $equipmentsTotal = Equipment::count();

        // Ici on respecte tes statuts vus dans ton UI: Disponible / Assigné / Maintenance
        $equipmentsStock = Equipment::where('status', 'Disponible')->count();
        $equipmentsAssigned = Equipment::where('status', 'Assigné')->count();
        $equipmentsMaintenance = Equipment::where('status', 'Maintenance')->count();

        // Répartition par TYPE (pour ton donut “Répartition du parc informatique”)
        $equipmentsByType = Equipment::select('type', DB::raw('COUNT(*) as total'))
            ->groupBy('type')
            ->orderByDesc('total')
            ->get()
            ->map(fn ($row) => [
                'type' => $row->type ?? 'Inconnu',
                'total' => (int) $row->total,
            ])
            ->values();

        // ---------------------------
        // ✅ UTILISATEURS
        // ---------------------------
        $usersTotal = User::count();

        // si tu as une table séparée support_agents, adapte.
        // sinon tu peux compter par role
        $supportAgentsTotal = User::where('role', 'support')->count();

        return response()->json([
            'tickets_open'           => $ticketsOpen,
            'tickets_in_progress'    => $ticketsInProgress,
            'tickets_resolved_today' => $ticketsResolvedToday,
            'tickets_new_today'      => $ticketsNewToday,

            'avg_resolution_hours'   => $avgResolutionHours,

            'equipments_total'       => $equipmentsTotal,
            'equipments_stock'       => $equipmentsStock,
            'equipments_assigned'    => $equipmentsAssigned,
            'equipments_maintenance' => $equipmentsMaintenance,

            'equipments_by_type'     => $equipmentsByType,

            'users_total'            => $usersTotal,
            'support_agents_total'   => $supportAgentsTotal,
        ]);
    }
}
