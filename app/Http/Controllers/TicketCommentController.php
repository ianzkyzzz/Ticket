<?php

namespace App\Http\Controllers;

use App\Enums\ActivityAction;
use App\Http\Requests\StoreTicketCommentRequest;
use App\Http\Requests\UpdateTicketCommentRequest;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\TicketCommentAttachment;
use App\Notifications\NewCommentNotification;
use App\Services\ActivityLogService;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

class TicketCommentController extends Controller
{
    public function store(StoreTicketCommentRequest $request, Ticket $ticket, ActivityLogService $activityLog)
    {
        $comment = $ticket->allComments()->create([
            'user_id' => $request->user()->id,
            'parent_id' => $request->validated('parent_id'),
            'body' => $request->validated('body'),
        ]);

        foreach ($request->file('attachments', []) as $file) {
            $path = $file->store("tickets/{$ticket->id}/comments/{$comment->id}", 'local');

            $comment->attachments()->create([
                'file_path' => $path,
                'file_name' => $file->getClientOriginalName(),
                'file_size' => $file->getSize(),
                'mime_type' => $file->getClientMimeType(),
            ]);
        }

        $activityLog->log(
            $ticket,
            $request->user(),
            ActivityAction::CommentAdded,
            "{$request->user()->name} added a comment.",
        );

        $recipients = collect([$ticket->employee, $ticket->mainTechnician, $ticket->assignedAdmin, ...$ticket->assistingTechnicians])
            ->filter()
            ->reject(fn ($user) => $user->id === $request->user()->id)
            ->unique('id');

        Notification::send($recipients, new NewCommentNotification($ticket, $comment));

        return back()->with('success', 'Comment added.');
    }

    public function update(UpdateTicketCommentRequest $request, TicketComment $comment)
    {
        $comment->update([
            'body' => $request->validated('body'),
            'is_edited' => true,
            'edited_at' => now(),
        ]);

        return back()->with('success', 'Comment updated.');
    }

    public function destroy(TicketComment $comment)
    {
        $this->authorize('delete', $comment);

        $comment->delete();

        return back()->with('success', 'Comment deleted.');
    }

    public function downloadAttachment(TicketComment $comment, TicketCommentAttachment $attachment)
    {
        $this->authorize('view', $comment->ticket);

        return Storage::disk('local')->download($attachment->file_path, $attachment->file_name);
    }
}
