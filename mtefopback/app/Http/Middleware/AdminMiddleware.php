<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user(); // User via Sanctum

        // 🟥 1) Pas connecté
        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }

        // 🟥 2) Connecté mais PAS l’admin principal
        if (strtolower($user->email ?? '') !== 'admin@mtefpls.gov') {
            return response()->json([
                'message' => 'Forbidden. Only main admin allowed.'
            ], 403);
        }

        // 🟩 3) OK : c'est bien admin@mtefpls.gov
        return $next($request);
    }
}
