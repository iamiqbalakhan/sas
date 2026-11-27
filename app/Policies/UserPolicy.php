<?php

namespace App\Policies;

use App\Models\User;

/** Only super admins manage staff accounts, and nobody can delete themselves. */
class UserPolicy
{
    public function viewAny(User $user): bool { return $user->isSuperAdmin(); }
    public function view(User $user): bool { return $user->isSuperAdmin(); }
    public function create(User $user): bool { return $user->isSuperAdmin(); }
    public function update(User $user): bool { return $user->isSuperAdmin(); }
    public function delete(User $user, User $target): bool { return $user->isSuperAdmin() && $user->isNot($target); }
    public function deleteAny(User $user): bool { return false; }
}
