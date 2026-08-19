<?php

use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\DownloadableFileController;
use App\Http\Controllers\Admin\ExportUsersController;
use App\Http\Controllers\Admin\GroweverSettingsController;
use App\Http\Controllers\Admin\HomePageController;
use App\Http\Controllers\Admin\MetaPixelController;
use App\Http\Controllers\Admin\OrcPageController;
use App\Http\Controllers\Admin\PopupNoticeController;
use App\Http\Controllers\Admin\SeoController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\DownloadFileController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MetaPixelEventController;
use App\Http\Controllers\OrderRatioCheckerController;
use App\Http\Controllers\Manager\DashboardController as ManagerDashboardController;
use App\Models\User;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::get('/', HomeController::class)->name('home');
Route::get('/download/{downloadableFile}', DownloadFileController::class)->name('download');

// Pending approval page (authenticated but not approved)
Route::middleware(['auth'])->get('approval/pending', function () {
    if (auth()->user()->isApproved() || auth()->user()->isAdmin()) {
        return redirect()->route('dashboard');
    }

    return \Inertia\Inertia::render('auth/approval-pending');
})->name('approval.pending');

// Redirect /dashboard to the correct role-based dashboard
Route::middleware(['auth', 'verified', 'approved'])->get('dashboard', function () {
    $url = match (auth()->user()->role) {
        User::ROLE_ADMIN => '/admin/dashboard',
        User::ROLE_MANAGER => '/manager/dashboard',
        default => '/user/dashboard',
    };

    return redirect($url);
})->name('dashboard');

// Admin routes (admins are always approved, no 'approved' middleware needed)
Route::middleware(['auth', 'verified', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('dashboard', AdminDashboardController::class)->name('dashboard');
    Route::get('home-editor', [HomePageController::class, 'index'])->name('home.index');
    Route::post('home-editor', [HomePageController::class, 'update'])->name('home.update');
    Route::post('home-editor/image', [HomePageController::class, 'uploadImage'])->name('home.image');
    Route::get('users/export/excel', [ExportUsersController::class, 'excel'])->name('users.export.excel');
    Route::get('users/export/pdf', [ExportUsersController::class, 'pdf'])->name('users.export.pdf');
    Route::resource('users', UserController::class)->except(['show']);
    Route::get('downloadable-files', [DownloadableFileController::class, 'index'])->name('downloadable-files.index');
    Route::post('downloadable-files', [DownloadableFileController::class, 'store'])->name('downloadable-files.store');
    Route::post('downloadable-files/{downloadableFile}/toggle', [DownloadableFileController::class, 'toggleActive'])->name('downloadable-files.toggle');
    Route::delete('downloadable-files/{downloadableFile}', [DownloadableFileController::class, 'destroy'])->name('downloadable-files.destroy');
    Route::post('users/{user}/approve', [\App\Http\Controllers\Admin\UserApprovalController::class, 'approve'])->name('users.approve');
    Route::post('users/{user}/reject', [\App\Http\Controllers\Admin\UserApprovalController::class, 'reject'])->name('users.reject');
    Route::post('users/{user}/activate', [\App\Http\Controllers\Admin\UserApprovalController::class, 'activate'])->name('users.activate');
    Route::post('users/{user}/deactivate', [\App\Http\Controllers\Admin\UserApprovalController::class, 'deactivate'])->name('users.deactivate');
    Route::get('seo', [SeoController::class, 'index'])->name('seo.index');
    Route::post('seo', [SeoController::class, 'update'])->name('seo.update');
    Route::get('growever-settings', [GroweverSettingsController::class, 'index'])->name('growever.index');
    Route::post('growever-settings', [GroweverSettingsController::class, 'update'])->name('growever.update');
    Route::get('orc-page-editor', [OrcPageController::class, 'index'])->name('orc-page.index');
    Route::post('orc-page-editor', [OrcPageController::class, 'update'])->name('orc-page.update');
    Route::get('meta-pixel', [MetaPixelController::class, 'index'])->name('meta-pixel.index');
    Route::post('meta-pixel', [MetaPixelController::class, 'update'])->name('meta-pixel.update');
    Route::get('popup-notice', [PopupNoticeController::class, 'index'])->name('popup-notice.index');
    Route::post('popup-notice', [PopupNoticeController::class, 'update'])->name('popup-notice.update');
    Route::get('api-popup-settings', [\App\Http\Controllers\Admin\ApiPopupController::class, 'index'])->name('api-popup.index');
    Route::post('api-popup-settings', [\App\Http\Controllers\Admin\ApiPopupController::class, 'update'])->name('api-popup.update');
});

// Manager routes
Route::middleware(['auth', 'verified', 'approved', 'role:manager'])->prefix('manager')->name('manager.')->group(function () {
    Route::get('dashboard', ManagerDashboardController::class)->name('dashboard');
});

// User routes
Route::middleware(['auth', 'verified', 'approved', 'role:user'])->prefix('user')->name('user.')->group(function () {
    Route::inertia('dashboard', 'user/dashboard')->name('dashboard');
});

// Meta Pixel CAPI relay – accepts browser-fired events and relays to Meta CAPI server-side
Route::post('meta/events', [MetaPixelEventController::class, 'store'])->name('meta.events');

// Order Ratio Checker – public (no login required)
Route::get('order-ratio-checker', [OrderRatioCheckerController::class, 'index'])->name('order-ratio-checker');
Route::post('order-ratio-checker/check', [OrderRatioCheckerController::class, 'check'])->name('order-ratio-checker.check');
// Test connection – admin only
Route::middleware(['auth', 'verified', 'role:admin'])->get('order-ratio-checker/test-connection', [OrderRatioCheckerController::class, 'testConnection'])->name('order-ratio-checker.test-connection');

require __DIR__.'/settings.php';
