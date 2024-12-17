<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run()
    {
        $permissions = [
            'manage_users',
            'send_messages',
        ];

        foreach ($permissions as $permission) {
            Permission::create(['name' => $permission]);
        }

        $adminRole = Role::findByName(UserRole::ADMIN->value);
        $adminRole->givePermissionTo(['manage_users', 'send_messages']);

        $userRole = Role::findByName(UserRole::USER->value);
        $userRole->givePermissionTo(['send_messages']);
    }
}
