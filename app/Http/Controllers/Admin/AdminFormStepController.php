<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\FormStep;
use App\Models\RegistrationCampaign;
use Illuminate\Http\Request;

class AdminFormStepController extends Controller
{
    public function store(Request $request, RegistrationCampaign $campaign)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer', 'min:1'],
        ]);

        $campaign->steps()->create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? null,
            'sort_order' => $validated['sort_order'] ?? 1,
        ]);

        return back()->with('success', 'Etape ajoutee.');
    }

    public function update(Request $request, FormStep $step)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'sort_order' => ['required', 'integer', 'min:1'],
        ]);

        $step->update($validated);

        return back()->with('success', 'Etape mise a jour.');
    }

    public function destroy(FormStep $step)
    {
        if ($step->fields()->exists()) {
            return back()->with('error', 'Supprimez ou deplacez les champs de cette etape avant de la supprimer.');
        }

        $step->delete();

        return back()->with('success', 'Etape supprimee.');
    }
}
