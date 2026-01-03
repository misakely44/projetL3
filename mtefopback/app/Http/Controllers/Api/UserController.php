<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    // 🔎 Liste des comptes en attente (pour l'admin)
    public function pending()
    {
        $users = User::where('status', 'pending')
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json($users);
    }

    // ✅ Approver un compte utilisateur / support
    public function approve(User $user)
    {
        if ($user->status !== 'pending') {
            return response()->json([
                'message' => "Ce compte n'est pas en attente.",
            ], 400);
        }

        $user->status      = 'active';
        $user->approved_by = auth()->id();
        $user->approved_at = now();
        $user->save();

        return response()->json([
            'message' => 'Compte approuvé avec succès.',
            'user'    => $user,
        ]);
    }
}
