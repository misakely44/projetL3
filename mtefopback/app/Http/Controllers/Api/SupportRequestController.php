<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;

class SupportRequestController extends Controller
{
    public function pending()
    {
        $supports = User::query()
            ->whereRaw('LOWER(role) = ?', ['support']) // robuste à la casse
            ->where('status', 'pending')
            ->select('id', 'name', 'email', 'phone', 'speciality', 'status', 'created_at')
            ->orderByDesc('created_at')
            ->get();

        return response()->json($supports);
    }

    public function approve(User $user)
    {
        $user->status = 'active';
        $user->save();

        return response()->json($user);
    }

    public function reject(User $user)
    {
        $user->status = 'rejected';
        $user->save();

        return response()->json($user);
    }
}
