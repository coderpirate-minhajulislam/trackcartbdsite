<?php

namespace Database\Seeders;

use App\Models\VisitorLog;
use Illuminate\Database\Seeder;

class VisitorLogSeeder extends Seeder
{
    public function run(): void
    {
        $pages = ['/', '/download', '/blog', '/about', '/contact'];
        $ips   = [
            '103.12.45.1', '192.168.1.10', '45.67.89.12', '203.0.113.5',
            '198.51.100.3', '172.16.0.1', '10.0.0.5', '185.220.101.2',
            '91.108.4.11', '77.88.55.66', '52.10.20.30', '8.8.8.8',
        ];

        for ($i = 6; $i >= 0; $i--) {
            $date      = now()->subDays($i);
            $viewCount = rand(15, 80);

            for ($v = 0; $v < $viewCount; $v++) {
                VisitorLog::create([
                    'ip_address' => $ips[array_rand($ips)],
                    'page'       => $pages[array_rand($pages)],
                    'user_agent' => 'Mozilla/5.0 (Seeder)',
                    'session_id' => 'seed_' . $i . '_' . $v,
                    'created_at' => $date->copy()->addMinutes(rand(0, 1440)),
                    'updated_at' => $date->copy()->addMinutes(rand(0, 1440)),
                ]);
            }
        }
    }
}
