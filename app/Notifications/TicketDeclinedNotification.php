<?php

namespace App\Notifications;

use App\Models\Ticket;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class TicketDeclinedNotification extends Notification
{
    use Queueable;

    public function __construct(public Ticket $ticket, public string $reason)
    {
    }

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'ticket_id' => $this->ticket->id,
            'ticket_number' => $this->ticket->ticket_number,
            'subject' => $this->ticket->subject,
            'message' => "Ticket {$this->ticket->ticket_number} was declined: {$this->reason}",
            'url' => route('tickets.show', $this->ticket),
        ];
    }
}
