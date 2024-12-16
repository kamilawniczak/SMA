<?php

namespace App\Http\Controllers;

use App\Http\Requests\DeleteAccountRequest;
use App\Http\Requests\ProfileUpdateRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request, User $profile): Response
    {


        return Inertia::render('Profile/EditPage', [
            'user' => $profile,
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request, User $profile): RedirectResponse
    {
        $this->authorize('update', $profile);

        if ($request->hasFile('avatar')) {
            $avatarPath = $request->file('avatar')->store('avatars', 'public');
            $validated['avatar'] = $avatarPath;
        }


        $profile->update($validated);

        return redirect()->back()->with('success', 'Your information has been updated.');

    }

    /**
     * Delete the user's account.
     */
    public function destroy(DeleteAccountRequest $request, User $profile): RedirectResponse
    {
        $this->authorize('delete', $profile);

        $request->validated();

        Auth::logout();

        $profile->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
