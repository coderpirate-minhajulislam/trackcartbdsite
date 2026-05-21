<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\VisitorLog;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $today = now()->toDateString();

        $visitorStats = [
            'todayVisitors'    => VisitorLog::whereDate('created_at', $today)
                ->distinct('ip_address')
                ->count('ip_address'),
            'todayPageViews'   => VisitorLog::whereDate('created_at', $today)->count(),
            'totalVisitors'    => VisitorLog::distinct('ip_address')->count('ip_address'),
            'totalPageViews'   => VisitorLog::count(),
            'last7Days'        => $this->getLast7DaysData(),
            'pageBreakdown'    => [
                'home'         => VisitorLog::where('page', '/')->count(),
                'ratioChecker' => VisitorLog::where('page', 'order-ratio-checker')->count(),
            ],
        ];

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'totalUsers'        => \App\Models\User::count(),
                'totalAdmins'       => \App\Models\User::where('role', 'admin')->count(),
                'totalManagers'     => \App\Models\User::where('role', 'manager')->count(),
                'totalRegularUsers' => \App\Models\User::where('role', 'user')->count(),
                'pendingApproval'   => \App\Models\User::where('is_approved', false)->where('role', '!=', 'admin')->count(),
                'inactiveUsers'     => \App\Models\User::where('is_active', false)->where('role', '!=', 'admin')->count(),
            ],
            'visitorStats' => $visitorStats,
        ]);
    }

    private function getLast7DaysData(): array
    {
        $days = [];
        for ($i = 6; $i >= 0; $i--) {
            $days[] = now()->subDays($i)->toDateString();
        }

        $rows = VisitorLog::select(
            DB::raw('DATE(created_at) as date'),
            DB::raw('COUNT(*) as page_views'),
            DB::raw('COUNT(DISTINCT ip_address) as unique_visitors')
        )
            ->whereDate('created_at', '>=', now()->subDays(6)->toDateString())
            ->groupBy(DB::raw('DATE(created_at)'))
            ->get()
            ->keyBy('date');

        return array_map(function (string $date) use ($rows) {
            return [
                'date'            => $date,
                'pageViews'       => $rows[$date]->page_views ?? 0,
                'uniqueVisitors'  => $rows[$date]->unique_visitors ?? 0,
            ];
        }, $days);
    }
}
