<?php

namespace App\Policies;

use App\Models\User;

/** Website content (services, packages, tests, blogs, FAQs...): any active staff member. */
class ContentPolicy
{
    public function viewAny(User $user): bool { return $user->status === 'active'; }
    public function view(User $user): bool { return $user->status === 'active'; }
    public function create(User $user): bool { return $user->status === 'active'; }
    public function update(User $user): bool { return $user->status === 'active'; }
    public function delete(User $user): bool { return $user->status === 'active'; }
    public function deleteAny(User $user): bool { return $user->status === 'active'; }
}
