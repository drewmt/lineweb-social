<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('spaces', function (Blueprint $table): void {
            $table->boolean('questions_enabled')->default(false);
            $table->boolean('library_enabled')->default(false);
            $table->string('theme', 20)->default('ocean');
        });
        Schema::table('posts', function (Blueprint $table): void {
            $table->string('kind', 16)->default('post');
            $table->index(['space_id', 'kind', 'published_at']);
        });
        Schema::create('post_solutions', function (Blueprint $table): void {
            $table->foreignId('post_id')->primary()->constrained()->cascadeOnDelete();
            $table->foreignId('comment_id')->unique()->constrained()->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('post_solutions');
        Schema::table('posts', function (Blueprint $table): void {
            $table->dropIndex(['space_id', 'kind', 'published_at']);
            $table->dropColumn('kind');
        });
        Schema::table('spaces', fn (Blueprint $table) => $table->dropColumn(['questions_enabled', 'library_enabled', 'theme']));
    }
};
