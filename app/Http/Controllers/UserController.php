<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\DeleteAccountRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rules\Enum;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $allowedFilters = ['name', 'surname', 'email'];

        $paginated = User::query()
            ->filterAndSort($request, $allowedFilters)->paginate();

        $paginated->getCollection()->transform(fn ($user) => UserResource::make($user)->resolve()
        );

        return Inertia::render('Users/IndexPage', [
            'users' => $paginated,
        ]);
    }

    /**
     * Display the user's profile form.
     */
    public function edit(Request $request, User $user): Response
    {

        return Inertia::render('Users/EditPage', [
            'user' => $user,
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(UpdateUserRequest $request, User $user): RedirectResponse
    {
        $this->authorize('update', $user);

        $validated = $request->validated();

        if ($request->hasFile('avatar')) {
            $avatarPath = $request->file('avatar')->store('avatars', 'public');
            $validated['avatar'] = $avatarPath;
        }

        $user->update($validated);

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

    public function updateRole(Request $request, User $user)
    {
        $validated = $request->validate([
            'role' => ['required',new Enum(UserRole::class)],
        ]);

        $user->update([
            'role' => $validated['role'],
        ]);

        return to_route('admin.users.index');
    }
}
