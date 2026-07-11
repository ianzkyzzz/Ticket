<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\KanbanController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\TicketAssignmentController;
use App\Http\Controllers\TicketAttachmentController;
use App\Http\Controllers\TicketCommentController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\TicketPriorityController;
use App\Http\Controllers\TicketStatusController;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
})->name('home');

/*
 | One-time deployment setup route (CLI-free hosting without Scheduled Tasks).
 | Runs migrations + the production seed when visited with the correct token.
 | Guarded by SETUP_TOKEN in .env. REMOVE this route (and the env var) after use.
 */
Route::get('/__setup/{token}', function (string $token) {
    $expected = (string) env('SETUP_TOKEN');
    abort_if($expected === '' || ! hash_equals($expected, $token), 403, 'Forbidden');

    Artisan::call('migrate', ['--force' => true]);
    $out = Artisan::output();

    Artisan::call('db:seed', ['--class' => 'ProductionSeeder', '--force' => true]);
    $out .= Artisan::output();

    return response('<pre>'.e($out)."\n\nDONE. Now remove the SETUP_TOKEN and this route.</pre>");
});

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    // Notifications (JSON, polled by the bell component)
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::get('notifications/unread-count', [NotificationController::class, 'unreadCount'])->name('notifications.unread-count');
    Route::post('notifications/{id}/read', [NotificationController::class, 'markRead'])->name('notifications.read');
    Route::post('notifications/read-all', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');

    // Kanban (main technician only)
    Route::get('kanban', [KanbanController::class, 'index'])->name('kanban.index');
    Route::patch('kanban/{ticket}/status', [KanbanController::class, 'update'])->name('kanban.status');

    Route::resource('tickets', TicketController::class)->only(['index', 'create', 'store', 'show']);
    Route::patch('tickets/{ticket}/assign', [TicketAssignmentController::class, 'update'])->name('tickets.assign');
    Route::patch('tickets/{ticket}/status', [TicketStatusController::class, 'update'])->name('tickets.status');
    Route::patch('tickets/{ticket}/reopen', [TicketStatusController::class, 'reopen'])->name('tickets.reopen');
    Route::patch('tickets/{ticket}/decline', [TicketStatusController::class, 'decline'])->name('tickets.decline');
    Route::patch('tickets/{ticket}/priority', [TicketPriorityController::class, 'update'])->name('tickets.priority');

    Route::post('tickets/{ticket}/comments', [TicketCommentController::class, 'store'])->name('tickets.comments.store');
    Route::patch('comments/{comment}', [TicketCommentController::class, 'update'])->name('comments.update');
    Route::delete('comments/{comment}', [TicketCommentController::class, 'destroy'])->name('comments.destroy');
    Route::get('comments/{comment}/attachments/{attachment}', [TicketCommentController::class, 'downloadAttachment'])->name('comments.attachments.download');

    Route::post('tickets/{ticket}/attachments', [TicketAttachmentController::class, 'store'])->name('tickets.attachments.store');
    Route::get('tickets/{ticket}/attachments/{attachment}', [TicketAttachmentController::class, 'download'])->name('tickets.attachments.download');
    Route::delete('tickets/{ticket}/attachments/{attachment}', [TicketAttachmentController::class, 'destroy'])->name('tickets.attachments.destroy');

    // Admin CRUD
    Route::resource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('departments', DepartmentController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('categories', CategoryController::class)->only(['index', 'store', 'update', 'destroy']);

    // Reports
    Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
    Route::get('reports/export/excel', [ReportController::class, 'exportExcel'])->name('reports.export.excel');
    Route::get('reports/export/pdf', [ReportController::class, 'exportPdf'])->name('reports.export.pdf');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
