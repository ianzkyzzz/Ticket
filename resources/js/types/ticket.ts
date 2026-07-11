import { Department, User } from '@/types/index';

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export type TicketStatus =
    | 'open'
    | 'assigned'
    | 'in_progress'
    | 'waiting_for_employee'
    | 'on_hold'
    | 'resolved'
    | 'closed'
    | 'cancelled';

export interface Category {
    id: number;
    name: string;
    description: string | null;
}

export interface TicketAttachment {
    id: number;
    file_path: string;
    file_name: string;
    file_size: number;
    mime_type: string;
    user?: User;
    created_at: string;
}

export interface TicketComment {
    id: number;
    ticket_id: number;
    user_id: number;
    parent_id: number | null;
    body: string;
    is_edited: boolean;
    edited_at: string | null;
    user?: User;
    attachments?: TicketAttachment[];
    replies?: TicketComment[];
    created_at: string;
}

export interface ActivityLog {
    id: number;
    action: string;
    field_changed: string | null;
    old_value: string | null;
    new_value: string | null;
    description: string;
    user?: User;
    created_at: string;
}

export interface Ticket {
    id: number;
    ticket_number: string;
    subject: string;
    description: string;
    category_id: number;
    department_id: number;
    employee_id: number;
    assigned_admin_id: number | null;
    main_technician_id: number | null;
    priority: TicketPriority;
    status: TicketStatus;
    due_date: string | null;
    closed_at: string | null;
    decline_reason: string | null;
    created_at: string;
    updated_at: string;
    category?: Category;
    department?: Department;
    employee?: User;
    assigned_admin?: User | null;
    main_technician?: User | null;
    assisting_technicians?: User[];
    comments?: TicketComment[];
    attachments?: TicketAttachment[];
    activity_logs?: ActivityLog[];
}
