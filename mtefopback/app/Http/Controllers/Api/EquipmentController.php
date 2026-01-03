<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Equipment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class EquipmentController extends Controller
{
    // 🟦 1. PARC INFORMATIQUE : tous les matériels
    public function index()
    {
        return Equipment::with(['office', 'user'])
            ->orderByDesc('id')
            ->get();
    }

    /**
     * 🟩 2. POSTES DE TRAVAIL : uniquement les équipements ASSIGNÉS
     */
    public function workstations()
    {
        return Equipment::with(['office', 'user'])
            ->where('status', 'Assigné')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * 🟨 3. STOCK INFORMATIQUE : uniquement les équipements DISPONIBLES
     */
    public function stock()
    {
        return Equipment::with(['office', 'user'])
            ->where('status', 'Disponible')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * 🟧 4. MAINTENANCE : uniquement les équipements en maintenance
     */
    public function maintenance()
    {
        return Equipment::with(['office', 'user'])
            ->where('status', 'Maintenance')
            ->orderByDesc('id')
            ->get();
    }

    /**
     * 🆕 5. MATÉRIEL DU BUREAU DE L'UTILISATEUR CONNECTÉ
     */
    public function myEquipments(Request $request)
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([], 200);
        }

        $query = Equipment::with(['office', 'user'])
            ->where('status', 'Assigné')
            ->orderByDesc('id');

        if (!empty($user->office_code)) {
            $query->where(function ($q) use ($user) {
                $q->whereHas('office', function ($sub) use ($user) {
                    $sub->where('code', $user->office_code);
                })
                ->orWhere('location', 'like', $user->office_code . ' -%');
            });
        } elseif (!empty($user->office)) {
            $query->where('location', 'like', $user->office . '%');
        }

        return $query->get();
    }

    // 🔵 Création d’un matériel
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'          => ['required','string','min:2'],
            'type'          => ['required', Rule::in(['Portable','Bureau','Écran','Imprimante','Mobile'])],
            'status'        => ['required', Rule::in(['Disponible','Assigné','Maintenance'])],
            'serial_number' => ['required','string','unique:equipments,serial_number'],

            'location'      => ['nullable','string'],
            'asset_id'      => ['nullable','string'],
            'warranty_end'  => ['nullable','date'],
            'user_id'       => ['nullable','integer','exists:users,id'],
            'department_name' => ['nullable','string','max:255'],

            'model'        => ['nullable','string','max:255'],
            'cpu'          => ['nullable','string','max:255'],
            'ram'          => ['nullable','string','max:100'],
            'storage'      => ['nullable','string','max:100'],
            'ip_address'   => ['nullable','string','max:100'],

            'office_id'    => ['nullable','integer','exists:offices,id'],
        ]);

        try {
            $eq = Equipment::create($data);
            $eq->load(['office', 'user']);
            return response()->json($eq, 201);
        } catch (\Throwable $e) {
            Log::error('Erreur création équipement', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'Erreur serveur'], 500);
        }
    }

    // 🟣 Mise à jour complète (PUT)
    public function update(Request $request, Equipment $equipment)
    {
        $data = $request->validate([
            'name'          => ['sometimes','string','min:2'],
            'type'          => ['sometimes', Rule::in(['Portable','Bureau','Écran','Imprimante','Mobile'])],
            'status'        => ['sometimes', Rule::in(['Disponible','Assigné','Maintenance'])],
            'serial_number' => ['sometimes','string','unique:equipments,serial_number,'.$equipment->id],

            'location'      => ['sometimes','nullable','string'],
            'asset_id'      => ['sometimes','nullable','string'],
            'warranty_end'  => ['sometimes','nullable','date'],
            'user_id'       => ['sometimes','nullable','integer','exists:users,id'],

            'department_name' => ['sometimes','nullable','string','max:255'],
            'model'           => ['sometimes','nullable','string','max:255'],
            'cpu'             => ['sometimes','nullable','string','max:255'],
            'ram'             => ['sometimes','nullable','string','max:100'],
            'storage'         => ['sometimes','nullable','string','max:100'],
            'ip_address'      => ['sometimes','nullable','string','max:100'],

            'office_id'       => ['sometimes','nullable','integer','exists:offices,id'],
        ]);

        $equipment->update($data);
        $equipment->load(['office', 'user']);

        return response()->json($equipment);
    }

    /**
     * ✅ 🆕 PATCH : MAJ PARTIELLE (status / location)
     * Utilisé par l’espace utilisateur lors de la déclaration de maintenance
     */
    public function patch(Request $request, Equipment $equipment)
    {
        $data = $request->validate([
            'status'   => ['nullable', Rule::in(['Disponible','Assigné','Maintenance'])],
            'location' => ['nullable','string','max:255'],
        ]);

        if (array_key_exists('status', $data)) {
            $equipment->status = $data['status'];
        }

        if (array_key_exists('location', $data)) {
            $equipment->location = $data['location'];
        }

        $equipment->save();
        $equipment->load(['office', 'user']);

        return response()->json($equipment);
    }
}
