<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class PasswordController extends Controller
{
    /**
     * Update the user's password.
     */
    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'currentPassword' => ['required', 'current_password'],
            'newPassword' => ['required', Password::defaults()],
            'confirmNewPassword' => ['required', 'same:newPassword'],
        ]);

        $request->user()->update([
            'password' => Hash::make($validated['newPassword']),
        ]);

        return back();
    }
}
