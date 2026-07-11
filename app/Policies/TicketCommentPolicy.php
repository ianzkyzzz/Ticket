<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;

class TicketCommentPolicy
{
    /**
     * Determine whether the user can add a comment to the given ticket.
     * Any ticket participant (owner, main/assisting technician) or an admin may comment.
     */
    public function create(User $user, Ticket $ticket): bool
    {
        return $user->role === Role::Admin || $ticket->hasParticipant($user);
    }

    /**
     * Determine whether the user can update the comment (author only, within the edit window).
     */
    public function update(User $user, TicketComment $ticketComment): bool
    {
        return $ticketComment->user_id === $user->id;
    }

    /**
     * Determine whether the user can delete the comment (author or admin).
     */
    public function delete(User $user, TicketComment $ticketComment): bool
    {
        return $user->role === Role::Admin || $ticketComment->user_id === $user->id;
    }
}
