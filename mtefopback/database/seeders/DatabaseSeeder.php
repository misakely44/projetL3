<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 🔥 Admin principal unique
        User::firstOrCreate(
            ['email' => 'admin@mtefpls.gov'],
            [
                'name'     => 'Admin Principal',
                'password' => Hash::make('admin1234'),
                'role'     => 'ADMIN',
                'status'   => 'active',
                'phone'    => '0000000000',
            ]
        );

        // autres seeders si tu veux les ajouter ici…
        // $this->call([
        //     DefaultUsersSeeder::class,
        // ]);
       $this->call(OfficeSeeder::class); }
}
