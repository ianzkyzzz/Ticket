<?php

namespace App\Enums;

enum ActivityAction: string
{
    case Created = 'created';
    case Assigned = 'assigned';
    case TechnicianChanged = 'technician_changed';
    case PriorityChanged = 'priority_changed';
    case StatusChanged = 'status_changed';
    case CommentAdded = 'comment_added';
    case AttachmentUploaded = 'attachment_uploaded';
    case Closed = 'closed';
    case Declined = 'declined';

    public function label(): string
    {
        return match ($this) {
            self::Created => 'Ticket Created',
            self::Assigned => 'Assignment Changed',
            self::TechnicianChanged => 'Technician Changed',
            self::PriorityChanged => 'Priority Changed',
            self::StatusChanged => 'Status Changed',
            self::CommentAdded => 'Comment Added',
            self::AttachmentUploaded => 'Attachment Uploaded',
            self::Closed => 'Ticket Closed',
            self::Declined => 'Ticket Declined',
        };
    }
}
