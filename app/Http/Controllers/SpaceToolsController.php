<?php

namespace App\Http\Controllers;

use App\Enums\CoverTheme;
use App\Enums\SpaceAuditAction;
use App\Models\Space;
use App\Models\SpaceAuditLog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class SpaceToolsController extends Controller
{
    public function __invoke(Request $request, Space $space): RedirectResponse
    {
        Gate::authorize('configure', $space);
        $data = $request->validate([
            'questions' => ['required', 'boolean'],
            'library' => ['required', 'boolean'],
            'theme' => ['required', 'string', Rule::enum(CoverTheme::class)],
        ]);

        DB::transaction(function () use ($space, $data): void {
            $current = Space::query()->lockForUpdate()->findOrFail($space->id);
            Gate::authorize('configure', $current);
            $current->questions_enabled = (bool) $data['questions'];
            $current->library_enabled = (bool) $data['library'];
            $current->theme = $data['theme'];
            if ($current->isDirty()) {
                $current->save();
                SpaceAuditLog::query()->create([
                    'space_id' => $current->id,
                    'actor_id' => $current->owner_id,
                    'action' => SpaceAuditAction::ToolsUpdated,
                    'context' => $current->tools(),
                ]);
            }
        });

        return back()->with('status', 'Space settings saved.');
    }
}
