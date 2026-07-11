<?php

namespace App\Http\Controllers;

use App\Enums\ActivityAction;
use App\Enums\Role;
use App\Http\Requests\StoreTicketAttachmentRequest;
use App\Models\Ticket;
use App\Models\TicketAttachment;
use App\Notifications\NewAttachmentNotification;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

class TicketAttachmentController extends Controller
{
    public function store(StoreTicketAttachmentRequest $request, Ticket $ticket, ActivityLogService $activityLog)
    {
        $file = $request->file('file');
        $path = $file->store("tickets/{$ticket->id}/attachments", 'local');

        $attachment = $ticket->attachments()->create([
            'user_id' => $request->user()->id,
            'file_path' => $path,
            'file_name' => $file->getClientOriginalName(),
            'file_size' => $file->getSize(),
            'mime_type' => $file->getClientMimeType(),
        ]);

        $activityLog->log(
            $ticket,
            $request->user(),
            ActivityAction::AttachmentUploaded,
            "{$request->user()->name} uploaded \"{$attachment->file_name}\".",
        );

        $recipients = collect([$ticket->employee, $ticket->mainTechnician, $ticket->assignedAdmin, ...$ticket->assistingTechnicians])
            ->filter()
            ->reject(fn ($user) => $user->id === $request->user()->id)
            ->unique('id');

        Notification::send($recipients, new NewAttachmentNotification($ticket, $attachment));

        return back()->with('success', 'Attachment uploaded.');
    }

    public function download(Request $request, Ticket $ticket, TicketAttachment $attachment)
    {
        $this->authorize('view', $ticket);

        return Storage::disk('local')->download($attachment->file_path, $attachment->file_name);
    }

    public function destroy(Request $request, Ticket $ticket, TicketAttachment $attachment)
    {
        abort_unless(
            $request->user()->role === Role::Admin || $attachment->user_id === $request->user()->id,
            403,
        );

        Storage::disk('local')->delete($attachment->file_path);
        $attachment->delete();

        return back()->with('success', 'Attachment removed.');
    }
}
