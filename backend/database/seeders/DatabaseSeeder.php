<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedSuperAdmin();
        $this->call([ContentSeeder::class, RedirectSeeder::class]);
    }

    /**
     * Creates the first super admin from ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD.
     * There is deliberately no hard-coded default password: if none is set, a
     * random one is generated and printed once.
     */
    private function seedSuperAdmin(): void
    {
        $email = env('ADMIN_SEED_EMAIL');
        if (! $email || User::where('email', $email)->exists()) {
            if (! $email) {
                $this->command?->warn('ADMIN_SEED_EMAIL not set - skipping admin user. Create one with: php artisan make:filament-user');
            }

            return;
        }

        $password = env('ADMIN_SEED_PASSWORD') ?: Str::password(16);

        User::create([
            'name' => env('ADMIN_SEED_NAME', 'Administrator'),
            'email' => $email,
            'password' => $password,
            'role' => Role::SuperAdmin,
            'status' => 'active',
        ]);

        if (! env('ADMIN_SEED_PASSWORD')) {
            $this->command?->info("Super admin {$email} created. Temporary password: {$password}  (change it after first login)");
        }
    }
}
