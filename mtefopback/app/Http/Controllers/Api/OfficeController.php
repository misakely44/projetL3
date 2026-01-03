<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Office;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class OfficeController extends Controller
{
    /**
     * 🟦 Liste de tous les bureaux (portes / services)
     * GET /api/v1/offices
     */
    public function index(Request $request)
    {
        try {
            $query = Office::query();

            if ($search = $request->query('q')) {
                $query->where(function ($q) use ($search) {
                    $q->where('code', 'like', '%' . $search . '%')
                      ->orWhere('label', 'like', '%' . $search . '%');
                });
            }

            $offices = $query->orderBy('code')->get();

            return response()->json($offices);
        } catch (\Throwable $e) {
            Log::error('Erreur index offices', [
                'message' => $e->getMessage(),
                'trace'   => $e->getTraceAsString(),
            ]);

            return response()->json([
                'message' => 'Erreur lors du chargement des bureaux',
                'error'   => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * 🟩 Détail d’un bureau
     * GET /api/v1/offices/{office}
     */
    public function show(Office $office)
    {
        return response()->json($office);
    }

    /**
     * 🟧 Création d’un bureau
     * POST /api/v1/offices
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'code'  => ['required', 'string', 'max:50', 'unique:offices,code'],
            'label' => ['required', 'string', 'max:255'],
        ]);

        try {
            $office = Office::create($data);
            return response()->json($office, 201);
        } catch (\Throwable $e) {
            Log::error('Erreur création bureau', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'Erreur serveur', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * 🟣 Mise à jour d’un bureau
     * PUT /api/v1/offices/{office}
     */
    public function update(Request $request, Office $office)
    {
        $data = $request->validate([
            'code'  => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('offices', 'code')->ignore($office->id),
            ],
            'label' => ['sometimes', 'required', 'string', 'max:255'],
        ]);

        try {
            $office->update($data);
            return response()->json($office);
        } catch (\Throwable $e) {
            Log::error('Erreur mise à jour bureau', [
                'office_id' => $office->id,
                'error'     => $e->getMessage(),
            ]);
            return response()->json(['message' => 'Erreur serveur', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * 🔴 Suppression d’un bureau
     * DELETE /api/v1/offices/{office}
     */
    public function destroy(Office $office)
    {
        try {
            $office->delete();
            return response()->json(null, 204);
        } catch (\Throwable $e) {
            Log::error('Erreur suppression bureau', [
                'office_id' => $office->id,
                'error'     => $e->getMessage(),
            ]);
            return response()->json(['message' => 'Erreur serveur', 'error' => $e->getMessage()], 500);
        }
    }
}
