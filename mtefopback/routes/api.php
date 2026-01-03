<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\AgentTicketController;

use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\SupportAgentController;
use App\Http\Controllers\Api\EquipmentController;
use App\Http\Controllers\Api\OfficeController;
use App\Http\Controllers\Api\DashboardController;

/*
|--------------------------------------------------------------------------
| API Routes (/api/v1/...)
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    /* ----------------------------
     * ✅ AUTH (PUBLIC)
     * ---------------------------- */
    Route::post('/login',    [AuthController::class, 'login'])->name('login');
    Route::post('/register', [AuthController::class, 'register']);

    /* ----------------------------
     * ✅ BUREAUX / OFFICES (LECTURE PUBLIQUE)
     * ---------------------------- */
    Route::get('/offices',          [OfficeController::class, 'index']);
    Route::get('/offices/{office}', [OfficeController::class, 'show']);

    /* ----------------------------
     * ✅ EQUIPEMENTS / PARC INFO
     * (actuellement publics)
     * ---------------------------- */
    Route::get('/equipments', [EquipmentController::class, 'index']);

    // ⭐ STOCK INFORMATIQUE : uniquement les "Disponible"
    Route::get('/equipments/stock', [EquipmentController::class, 'stock']);

    // Création / mise à jour
    Route::post('/equipments',            [EquipmentController::class, 'store']);
    Route::put('/equipments/{equipment}', [EquipmentController::class, 'update']);

    // Postes de travail = équipements "Assigné"
    Route::get('/workstations', [EquipmentController::class, 'workstations']);

    // Équipements en maintenance
    Route::get('/maintenance-equipments', [EquipmentController::class, 'maintenance']);

    /* ----------------------------
     * ✅ TICKETS (PUBLIC)
     * ---------------------------- */
    Route::get('/tickets',       [TicketController::class, 'index']);
    Route::get('/tickets/stats', [TicketController::class, 'stats']);

    Route::get('/tickets/{id}',    [TicketController::class, 'show'])->whereNumber('id');
    Route::post('/tickets',        [TicketController::class, 'store']);
    Route::put('/tickets/{id}',    [TicketController::class, 'update'])->whereNumber('id');
    Route::delete('/tickets/{id}', [TicketController::class, 'destroy'])->whereNumber('id');

    Route::put('/tickets/{ticket}/assign', [TicketController::class, 'assign'])->whereNumber('ticket');

    /* ----------------------------
     * ✅ ROUTES PROTÉGÉES (auth:sanctum)
     * ---------------------------- */
    Route::middleware('auth:sanctum')->group(function () {

        /* ---- PROFIL CONNECTÉ ---- */
        Route::get('/me',      [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);

        /* ✅ DASHBOARD STATS */
        Route::get('/dashboard/stats', [DashboardController::class, 'index']);

        /* 🔐 ÉQUIPEMENTS DU BUREAU DE L'UTILISATEUR CONNECTÉ */
        Route::get('/my-equipments', [EquipmentController::class, 'myEquipments']);

        /* ✅✅ AJOUT ICI : PATCH PARTIEL (status/location) */
        Route::patch('/equipments/{equipment}', [EquipmentController::class, 'patch']);

        /* ---- DONNÉES ADMIN GÉNÉRIQUES ---- */
        Route::get('/admin/data', [AuthController::class, 'adminData']);

        /* ---- ROUTES AGENT SUPPORT ---- */
        Route::get('/agents/me/interventions',       [AgentTicketController::class, 'myInterventions']);
        Route::put('/tickets/{ticket}/complete',     [AgentTicketController::class, 'markDone']);
        Route::put('/tickets/{ticket}/part-request', [AgentTicketController::class, 'requestPart']);

        /* ---- LISTE SUPPORT (pour tout utilisateur connecté) ---- */
        Route::get('/support-agents',      [SupportAgentController::class, 'index']);
        Route::get('/support-agents/{id}', [SupportAgentController::class, 'show']);

        /* ----------------------------
         * 🔒 ROUTES RÉSERVÉES À L'ADMIN PRINCIPAL
         * ---------------------------- */
        Route::middleware(\App\Http\Middleware\AdminMiddleware::class)->group(function () {

            /* ✅✅✅ NOUVELLES ROUTES MAINTENANCE (ADMIN) */
            // Liste des maintenances (tickets avec equipment_id)
            Route::get('/maintenances', [TicketController::class, 'maintenances']);
            // Assigner une maintenance à un agent support (support_agents.id)
            Route::put('/maintenances/{ticket}/assign', [TicketController::class, 'assignMaintenance'])->whereNumber('ticket');

            /* ---- Gestion agents support ---- */
            Route::post('/support-agents',              [SupportAgentController::class, 'store']);
            Route::put('/support-agents/{id}',          [SupportAgentController::class, 'update']);
            Route::patch('/support-agents/{id}/status', [SupportAgentController::class, 'updateStatus']);

            /* ---- CRUD COMPLET BUREAUX (ADMIN ONLY) ---- */
            Route::post('/offices',            [OfficeController::class, 'store']);
            Route::put('/offices/{office}',    [OfficeController::class, 'update']);
            Route::delete('/offices/{office}', [OfficeController::class, 'destroy']);

            /* ----------------------------
             * 👥 GESTION DES COMPTES UTILISATEURS / SUPPORT
             * ---------------------------- */
            Route::get('/users', [AuthController::class, 'index']);
            Route::get('/users/pending', [AuthController::class, 'pendingRequests']);
            Route::post('/users/{id}/approve', [AuthController::class, 'approve']);
            Route::post('/users/{id}/reject',  [AuthController::class, 'reject']);

            Route::get('/support-requests/pending',       [AuthController::class, 'pendingSupportRequests']);
            Route::post('/support-requests/{id}/approve', [AuthController::class, 'approveSupport']);
            Route::post('/support-requests/{id}/reject',  [AuthController::class, 'rejectSupport']);
        });

    });
});
