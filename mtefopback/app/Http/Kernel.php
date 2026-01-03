<?php

namespace App\Http;

use Illuminate\Foundation\Http\Kernel as HttpKernel;

class Kernel extends HttpKernel
{
    /**
     * ---------------------------------------------------------------------
     * 🌍 GLOBAL MIDDLEWARE
     * Appliqué à TOUTES les requêtes HTTP
     * ---------------------------------------------------------------------
     */
    protected $middleware = [
        // Gère CORS
        \Illuminate\Http\Middleware\HandleCors::class,

        // Vérifie la taille des uploads
        \Illuminate\Foundation\Http\Middleware\ValidatePostSize::class,

        // Convertit les chaînes vides en null
        \Illuminate\Foundation\Http\Middleware\ConvertEmptyStringsToNull::class,
    ];

    /**
     * ---------------------------------------------------------------------
     * 🧩 GROUPES DE MIDDLEWARES
     * - "web" : routes web (sessions, cookies)
     * - "api" : routes API (Sanctum, throttle, bindings)
     * ---------------------------------------------------------------------
     */
    protected $middlewareGroups = [
        'web' => [
            // Si tu n'utilises pas les routes web, c’est normal que ce soit minimal
            \Illuminate\Routing\Middleware\SubstituteBindings::class,
        ],

        'api' => [
            // Limitation de débit API
            \Illuminate\Routing\Middleware\ThrottleRequests::class . ':api',

            // Résolution automatique des paramètres {id} => modèle
            \Illuminate\Routing\Middleware\SubstituteBindings::class,
        ],
    ];

    /**
     * ---------------------------------------------------------------------
     * 🔐 ALIAS DE MIDDLEWARE POUR LES ROUTES
     * ---------------------------------------------------------------------
     */
    protected $routeMiddleware = [
        // Auth via Sanctum
        'auth'     => \Illuminate\Auth\Middleware\Authenticate::class,

        // Vérification email
        'verified' => \Illuminate\Auth\Middleware\EnsureEmailIsVerified::class,

        // 🔥 Middleware Admin qui limite à un SEUL email : admin@mtefpls.gov
        'admin'    => \App\Http\Middleware\AdminMiddleware::class,
    ];
}
