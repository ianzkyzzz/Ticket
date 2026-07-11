<?php

namespace App\Notifications;

use App\Models\Ticket;
use App\Models\TicketAttachment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewAttachmentNotification extends Notification
{
    use Queueable;

    public function __construct(public Ticket $ticket, public TicketAttachment $attachment)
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
            'message' => "{$this->attachment->user->name} uploaded \"{$this->attachment->file_name}\" to ticket {$this->ticket->ticket_number}.",
            'url' => route('tickets.show', $this->ticket),
        ];
    }
}
