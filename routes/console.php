<?php

use App\Jobs\MediaWorkerHeartbeat;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('sanctum:prune-expired --hours=24')->daily();
Schedule::command('message-reports:prune')->daily()->withoutOverlapping();
Schedule::command('stories:prune')->hourly()->withoutOverlapping();
Schedule::command('posts:publish-due')->everyMinute()->withoutOverlapping(5);
Schedule::command('notifications:dispatch-digests')
    ->dailyAt('08:00')
    ->withoutOverlapping()
    ->onOneServer();
Schedule::command('media:videos-reconcile --execute')->daily()->withoutOverlapping();
Schedule::job(new MediaWorkerHeartbeat)->everyMinute();
