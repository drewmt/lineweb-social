<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('posts', function (Blueprint $table): void {
            $table->dateTime('scheduled_for')->nullable();
            $table->string('schedule_visibility', 16)->nullable();
            $table->string('schedule_issue', 24)->nullable();
            $table->unsignedInteger('schedule_version')->default(0);
            $table->index(['scheduled_for', 'id']);
        });
    }

    public function down(): void
    {
        Schema::table('posts', function (Blueprint $table): void {
            $table->dropIndex(['scheduled_for', 'id']);
            $table->dropColumn(['scheduled_for', 'schedule_visibility', 'schedule_issue', 'schedule_version']);
        });
    }
};
