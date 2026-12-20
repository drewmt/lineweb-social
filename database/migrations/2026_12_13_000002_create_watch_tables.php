<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['topic', 'post'] as $target) {
            Schema::create($target.'_watches', function (Blueprint $table) use ($target): void {
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->foreignId($target.'_id')->constrained()->cascadeOnDelete();
                $table->dateTime('created_at');
                $table->dateTime('seen_at');
                $table->unsignedBigInteger('seen_id');
                $table->primary(['user_id', $target.'_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('topic_watches');
        Schema::dropIfExists('post_watches');
    }
};
