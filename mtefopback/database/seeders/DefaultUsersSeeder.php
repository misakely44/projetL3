<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DefaultUsersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 👑 Admin (gestionnaire du parc)
        User::updateOrCreate(
            ['email' => 'admin@mtefpls.gov'],
            [
                'name'     => 'Admin MTEFPLS',
                'password' => Hash::make('password'), // à changer plus tard
                'role'     => 'ADMIN',
            ]
        );

        // 🛠️ Technicien support
        User::updateOrCreate(
            ['email' => 'support1@mtefpls.gov'],
            [
                'name'     => 'Technicien Support',
                'password' => Hash::make('password'),
                'role'     => 'SUPPORT',
            ]
        );

        // 👤 Utilisateur final (agent)
        User::updateOrCreate(
            ['email' => 'agent1@mtefpls.gov'],
            [
                'name'     => 'Utilisateur Agent',
                'password' => Hash::make('password'),
                'role'     => 'USER',
            ]
        );
    }
}
