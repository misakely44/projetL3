<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        // 'App\Models\Model' => 'App\Policies\ModelPolicy',
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();

        /*
        |--------------------------------------------------------------------------
        | 🔒 Gate: isAdmin
        |--------------------------------------------------------------------------
        |
        | Permet de protéger certaines routes en vérifiant si le compte a le rôle
        | "admin". Utilisé dans api.php avec ->middleware('can:isAdmin')
        |
        */
        Gate::define('isAdmin', function ($user) {
            return $user->role === 'admin';  // 👉 remplace par autre rôle si besoin
        });

        // Exemple de Gate (déjà dans ton fichier)
        // Gate::define('update-ticket', fn ($user, $ticket) => $user->id === $ticket->user_id);
    }
}
