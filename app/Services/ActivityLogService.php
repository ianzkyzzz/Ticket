<?php

namespace App\Services;

use App\Enums\ActivityAction;
use App\Models\Ticket;
use App\Models\User;

class ActivityLogService
{
    public function log(
        Ticket $ticket,
        User $user,
        ActivityAction $action,
        string $description,
        ?string $fieldChanged = null,
        ?string $oldValue = null,
        ?string $newValue = null,
    ): void {
        $ticket->activityLogs()->create([
            'user_id' => $user->id,
            'action' => $action,
            'field_changed' => $fieldChanged,
            'old_value' => $oldValue,
            'new_value' => $newValue,
            'description' => $description,
        ]);
    }
}
