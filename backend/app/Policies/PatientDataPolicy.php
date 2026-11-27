<?php

namespace App\Policies;

use App\Models\User;

/**
 * Appointments, test bookings and form submissions contain patient details,
 * so editors cannot see them - only admins and super admins.
 * Nobody creates these by hand; they come from the website.
 */
class PatientDataPolicy
{
    public function viewAny(User $user): bool { return $user->canManageBookings(); }
    public function view(User $user): bool { return $user->canManageBookings(); }
    public function create(User $user): bool { return false; }
    public function update(User $user): bool { return $user->canManageBookings(); }
    public function delete(User $user): bool { return $user->isSuperAdmin(); }
    public function deleteAny(User $user): bool { return $user->isSuperAdmin(); }
}
