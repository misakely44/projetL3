<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\SupportAgent;
use Illuminate\Http\Request;

class AgentTicketController extends Controller
{
    public function myInterventions(Request $req)
    {
        $user = $req->user();

        $agent = SupportAgent::query()
            ->where('user_id', $user->id)
            ->first();

        if (!$agent) {
            return response()->json([
                'maintenance' => [],
                'tickets' => [],
            ]);
        }

        // ✅ Tout ce qui est ASSIGNÉ à cet agent
        $assignedQuery = Ticket::query()
            ->where('assigned_to', $agent->id)
            ->latest();

        // ✅ Maintenance = ticket avec equipment_id
        $maintenance = (clone $assignedQuery)
            ->whereNotNull('equipment_id')
            ->get();

        // ✅ Tickets normaux = ticket sans equipment_id
        $tickets = (clone $assignedQuery)
            ->whereNull('equipment_id')
            ->get();

        return response()->json([
            'maintenance' => $maintenance,
            'tickets' => $tickets,
        ]);
    }

    public function markDone(Request $req, Ticket $ticket)
    {
        $user = $req->user();

        $agent = SupportAgent::query()
            ->where('user_id', $user->id)
            ->first();

        if (!$agent || (string)$ticket->assigned_to !== (string)$agent->id) {
            return response()->json([
                'message' => "Accès refusé : ce ticket n'est pas assigné à cet agent.",
            ], 403);
        }

        $validated = $req->validate([
            'resolution_note' => ['nullable', 'string', 'max:4000'],
        ]);

        $ticket->update([
            'status' => 'resolved',
            'resolution_status' => 'done',
            'resolved_at' => now(),
            'resolved_by' => $user->id,
            'resolution_note' => $validated['resolution_note'] ?? null,
            'part_needed' => false,
            'part_request_items' => null,
            'part_request_note' => null,
        ]);

        return response()->json(['data' => $ticket]);
    }

    public function requestPart(Request $req, Ticket $ticket)
    {
        $user = $req->user();

        $agent = SupportAgent::query()
            ->where('user_id', $user->id)
            ->first();

        if (!$agent || (string)$ticket->assigned_to !== (string)$agent->id) {
            return response()->json([
                'message' => "Accès refusé : ce ticket n'est pas assigné à cet agent.",
            ], 403);
        }

        $validated = $req->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.ref' => ['required', 'string', 'max:255'],
            'items.*.qty' => ['required', 'integer', 'min:1'],
            'items.*.note' => ['nullable', 'string', 'max:1000'],
            'note' => ['nullable', 'string', 'max:2000'],
        ]);

        $ticket->update([
            'status' => 'in_progress',
            'resolution_status' => 'part_needed',
            'part_needed' => true,
            'part_request_items' => $validated['items'],
            'part_request_note' => $validated['note'] ?? null,
        ]);

        return response()->json(['data' => $ticket]);
    }
}
